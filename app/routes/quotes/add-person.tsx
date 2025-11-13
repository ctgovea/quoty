import { data, redirect } from 'react-router'
import { prisma } from '#app/utils/db.server.ts'
import { parseWithZod } from '@conform-to/zod'
import { getFormProps, getInputProps, useForm } from '@conform-to/react'
import { z } from 'zod'
import { Form, useActionData } from 'react-router'
import { Button } from '#app/components/ui/button.tsx'
import { Input } from '#app/components/ui/input.tsx'
import { Label } from '#app/components/ui/label.tsx'
import { ErrorList } from '#app/components/forms.tsx'
import { type Route } from './+types/add-person.ts'

const PersonSchema = z.object({
	name: z.string().min(1, 'Name is required'),
	avatarUrl: z.string().url().optional().or(z.literal('')),
	birthLat: z.coerce.number().min(-90).max(90),
	birthLng: z.coerce.number().min(-180).max(180),
})

export async function action({ request }: Route.ActionArgs) {
	const formData = await request.formData()

	const submission = await parseWithZod(formData, {
		schema: PersonSchema,
	})

	if (submission.status !== 'success') {
		return data(
			{ result: submission.reply() },
			{ status: submission.status === 'error' ? 400 : 200 },
		)
	}

	const { name, avatarUrl, birthLat, birthLng } = submission.value

	const person = await prisma.person.create({
		data: {
			name,
			avatarUrl: avatarUrl || null,
			birthLat,
			birthLng,
		},
	})

	return redirect(`/quotes/person/${person.id}`)
}

export default function AddPersonRoute({
	actionData,
}: Route.ComponentProps) {
	const [form, fields] = useForm({
		lastResult: actionData?.result,
		onValidate({ formData }) {
			return parseWithZod(formData, { schema: PersonSchema })
		},
		shouldRevalidate: 'onBlur',
	})

	return (
		<div className="container mx-auto px-4 py-8 max-w-2xl">
			<h1 className="text-2xl font-bold mb-6">Add Person</h1>

			<Form method="post" {...getFormProps(form)}>
				<div className="space-y-4">
					<div>
						<Label htmlFor={fields.name.id}>Name</Label>
						<Input
							{...getInputProps(fields.name, { type: 'text' })}
							className="mt-1"
						/>
						<ErrorList errors={fields.name.errors} id={fields.name.errorId} />
					</div>

					<div>
						<Label htmlFor={fields.avatarUrl.id}>Avatar URL (optional)</Label>
						<Input
							{...getInputProps(fields.avatarUrl, { type: 'url' })}
							className="mt-1"
							placeholder="https://example.com/avatar.jpg"
						/>
						<ErrorList
							errors={fields.avatarUrl.errors}
							id={fields.avatarUrl.errorId}
						/>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div>
							<Label htmlFor={fields.birthLat.id}>Birth Latitude</Label>
							<Input
								{...getInputProps(fields.birthLat, { type: 'number' })}
								className="mt-1"
								step="any"
								placeholder="40.7128"
							/>
							<ErrorList
								errors={fields.birthLat.errors}
								id={fields.birthLat.errorId}
							/>
						</div>

						<div>
							<Label htmlFor={fields.birthLng.id}>Birth Longitude</Label>
							<Input
								{...getInputProps(fields.birthLng, { type: 'number' })}
								className="mt-1"
								step="any"
								placeholder="-74.0060"
							/>
							<ErrorList
								errors={fields.birthLng.errors}
								id={fields.birthLng.errorId}
							/>
						</div>
					</div>

					<p className="text-sm text-gray-600">
						Tip: You can find coordinates by right-clicking on a location in{' '}
						<a
							href="https://www.google.com/maps"
							target="_blank"
							rel="noopener noreferrer"
							className="text-violet-600 hover:underline"
						>
							Google Maps
						</a>
					</p>

					<ErrorList errors={form.errors} id={form.errorId} />

					<div className="flex gap-2">
						<Button type="submit">Add Person</Button>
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

