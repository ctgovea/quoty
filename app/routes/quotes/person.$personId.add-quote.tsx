import { data, redirect } from 'react-router'
import { prisma } from '#app/utils/db.server.ts'
import { invariantResponse } from '@epic-web/invariant'
import { parseWithZod } from '@conform-to/zod'
import { getFormProps, getInputProps, useForm } from '@conform-to/react'
import { z } from 'zod'
import { Form, useActionData, useLoaderData } from 'react-router'
import { Button } from '#app/components/ui/button.tsx'
import { Input } from '#app/components/ui/input.tsx'
import { Label } from '#app/components/ui/label.tsx'
import { Textarea } from '#app/components/ui/textarea.tsx'
import { ErrorList } from '#app/components/forms.tsx'
import { type Route } from './+types/person.$personId.add-quote.ts'

const QuoteSchema = z.object({
	text: z.string().min(1, 'Quote text is required'),
	tagIds: z.array(z.string()).optional(),
})

export async function loader({ params }: Route.LoaderArgs) {
	const person = await prisma.person.findUnique({
		where: { id: params.personId },
		select: { id: true, name: true },
	})

	invariantResponse(person, 'Person not found', { status: 404 })

	const tags = await prisma.tag.findMany({
		orderBy: { name: 'asc' },
	})

	return { person, tags }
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

	// Verify person exists
	const person = await prisma.person.findUnique({
		where: { id: params.personId },
		select: { id: true },
	})

	invariantResponse(person, 'Person not found', { status: 404 })

	// Create quote
	const quote = await prisma.quote.create({
		data: {
			text,
			personId: params.personId,
			tags: {
				create: finalTagIds.map((tagId) => ({
					tagId,
				})),
			},
		},
	})

	return redirect(`/quotes/person/${params.personId}`)
}

export default function AddQuoteRoute({
	loaderData,
	actionData,
}: Route.ComponentProps) {
	const { person, tags } = loaderData

	const [form, fields] = useForm({
		lastResult: actionData?.result,
		onValidate({ formData }) {
			return parseWithZod(formData, { schema: QuoteSchema })
		},
		shouldRevalidate: 'onBlur',
	})

	return (
		<div className="container mx-auto px-4 py-8 max-w-2xl">
			<h1 className="text-2xl font-bold mb-6">
				Add Quote for {person.name}
			</h1>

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
							{tags.map((tag) => (
								<div key={tag.id} className="flex items-center space-x-2">
									<input
										type="checkbox"
										id={`tag-${tag.id}`}
										name="tagIds"
										value={tag.id}
										className="h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
									/>
									<Label
										htmlFor={`tag-${tag.id}`}
										className="font-normal cursor-pointer"
									>
										{tag.name}
									</Label>
								</div>
							))}
						</div>
					</div>

					<ErrorList errors={form.errors} id={form.errorId} />

					<div className="flex gap-2">
						<Button type="submit">Add Quote</Button>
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

