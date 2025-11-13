import { data, redirect } from 'react-router'
import { prisma } from '#app/utils/db.server.ts'
import { invariantResponse } from '@epic-web/invariant'
import { parseWithZod } from '@conform-to/zod'
import { getFormProps, getInputProps, useForm } from '@conform-to/react'
import { z } from 'zod'
import { Form, useActionData, useLoaderData } from 'react-router'
import { Button } from '#app/components/ui/button.tsx'
import { Label } from '#app/components/ui/label.tsx'
import { Textarea } from '#app/components/ui/textarea.tsx'
import { ErrorList } from '#app/components/forms.tsx'
import { type Route } from './+types/person.$personId.quote.$quoteId.edit.ts'

const QuoteSchema = z.object({
	text: z.string().min(1, 'Quote text is required'),
	tagIds: z.array(z.string()).optional(),
})

export async function loader({ params }: Route.LoaderArgs) {
	const quote = await prisma.quote.findUnique({
		where: { id: params.quoteId },
		include: {
			person: {
				select: { id: true, name: true },
			},
			tags: {
				include: {
					tag: true,
				},
			},
		},
	})

	invariantResponse(quote, 'Quote not found', { status: 404 })
	invariantResponse(
		quote.person.id === params.personId,
		'Quote does not belong to this person',
		{ status: 404 },
	)

	const tags = await prisma.tag.findMany({
		orderBy: { name: 'asc' },
	})

	return { quote, tags }
}

export async function action({ request, params }: Route.ActionArgs) {
	const formData = await request.formData()

	// Get tagIds from form data (can be multiple with same name)
	const tagIds = formData.getAll('tagIds').filter(
		(id): id is string => typeof id === 'string',
	)

	const submission = await parseWithZod(formData, {
		schema: QuoteSchema.extend({
			tagIds: z.array(z.string()).optional(),
		}),
	})

	if (submission.status !== 'success') {
		return data(
			{ result: submission.reply() },
			{ status: submission.status === 'error' ? 400 : 200 },
		)
	}

	const { text } = submission.value
	const finalTagIds = tagIds

	// Verify quote exists and belongs to person
	const quote = await prisma.quote.findUnique({
		where: { id: params.quoteId },
		select: { personId: true },
	})

	invariantResponse(quote, 'Quote not found', { status: 404 })
	invariantResponse(
		quote.personId === params.personId,
		'Quote does not belong to this person',
		{ status: 404 },
	)

	// Update quote and tags
	await prisma.quote.update({
		where: { id: params.quoteId },
		data: {
			text,
			tags: {
				deleteMany: {},
				create: finalTagIds.map((tagId) => ({
					tagId,
				})),
			},
		},
	})

	return redirect(`/quotes/person/${params.personId}`)
}

export default function EditQuoteRoute({
	loaderData,
	actionData,
}: Route.ComponentProps) {
	const { quote, tags } = loaderData

	const [form, fields] = useForm({
		lastResult: actionData?.result,
		defaultValue: {
			text: quote.text,
			tagIds: quote.tags.map((qt) => qt.tag.id),
		},
		onValidate({ formData }) {
			return parseWithZod(formData, { schema: QuoteSchema })
		},
		shouldRevalidate: 'onBlur',
	})

	return (
		<div className="container mx-auto px-4 py-8 max-w-2xl">
			<h1 className="text-2xl font-bold mb-6">Edit Quote</h1>

			<Form method="post" {...getFormProps(form)}>
				<div className="space-y-4">
					<div>
						<Label htmlFor={fields.text.id}>Quote Text</Label>
						<Textarea
							{...getInputProps(fields.text, { type: 'textarea' })}
							className="mt-1"
							rows={6}
						/>
						<ErrorList errors={fields.text.errors} id={fields.text.errorId} />
					</div>

					<div>
						<Label>Tags</Label>
						<div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
							{tags.map((tag) => {
								const isChecked = quote.tags.some(
									(qt) => qt.tag.id === tag.id,
								)
								return (
									<div key={tag.id} className="flex items-center space-x-2">
										<input
											type="checkbox"
											id={`tag-${tag.id}`}
											name="tagIds"
											value={tag.id}
											defaultChecked={isChecked}
											className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
										/>
										<Label
											htmlFor={`tag-${tag.id}`}
											className="font-normal cursor-pointer"
										>
											{tag.name}
										</Label>
									</div>
								)
							})}
						</div>
					</div>

					<ErrorList errors={form.errors} id={form.errorId} />

					<div className="flex gap-2">
						<Button type="submit">Update Quote</Button>
						<Button
							type="button"
							variant="outline"
							onClick={() => window.history.back()}
						>
							Cancel
						</Button>
					</div>
				</div>
			</Form>
		</div>
	)
}

