import { data, redirect } from 'react-router'
import { prisma } from '#app/utils/db.server.ts'
import { invariantResponse } from '@epic-web/invariant'
import { Button } from '#app/components/ui/button.tsx'
import { QuoteCard } from '#app/components/QuoteCard.tsx'
import { Link } from 'react-router'
import { type Route } from './+types/person.$personId.ts'

export const meta: Route.MetaFunction = ({ data }) => {
	if (!data?.person) {
		return [{ title: 'Person Not Found | Quotes App' }]
	}
	return [
		{ title: `${data.person.name} - Quotes | Quotes App` },
		{ name: 'description', content: `Quotes from ${data.person.name}` },
	]
}

export async function loader({ params }: Route.LoaderArgs) {
	const person = await prisma.person.findUnique({
		where: { id: params.personId },
		include: {
			quotes: {
				include: {
					tags: {
						include: {
							tag: true,
						},
					},
				},
				orderBy: {
					createdAt: 'desc',
				},
			},
		},
	})

	invariantResponse(person, 'Person not found', { status: 404 })

	return { person }
}

export async function action({ request, params }: Route.ActionArgs) {
	const formData = await request.formData()
	const intent = formData.get('intent')

	if (intent === 'delete-quote') {
		const quoteId = formData.get('quoteId')
		invariantResponse(
			typeof quoteId === 'string',
			'quoteId must be a string',
			{ status: 400 },
		)

		// Verify quote belongs to this person
		const quote = await prisma.quote.findUnique({
			where: { id: quoteId },
			select: { personId: true },
		})

		invariantResponse(
			quote && quote.personId === params.personId,
			'Quote not found or does not belong to this person',
			{ status: 404 },
		)

		await prisma.quote.delete({
			where: { id: quoteId },
		})

		return data({ success: true })
	}

	throw new Response(`Invalid intent "${intent}"`, { status: 400 })
}

export default function PersonDetailRoute({
	loaderData,
	actionData,
}: Route.ComponentProps) {
	const { person } = loaderData

	return (
		<div className="container mx-auto px-4 py-8">
			<div className="mb-6">
				<Link
					to="/quotes"
					className="text-violet-600 hover:underline mb-4 inline-block"
				>
					← Back to Map
				</Link>
				<div className="flex items-center gap-4 mt-4">
					{person.avatarUrl ? (
						<img
							src={person.avatarUrl}
							alt={person.name}
							className="w-20 h-20 rounded-full object-cover"
						/>
					) : (
						<div className="w-20 h-20 rounded-full bg-violet-600 text-white flex items-center justify-center text-2xl font-semibold">
							{person.name.charAt(0)}
						</div>
					)}
					<div>
						<h1 className="text-3xl font-bold">{person.name}</h1>
						<p className="text-gray-600 mt-1">
							{person.quotes.length} quote{person.quotes.length !== 1 ? 's' : ''}
						</p>
					</div>
				</div>
			</div>

			<div className="mb-4">
				<Link to={`/quotes/person/${person.id}/add-quote`}>
					<Button>Add Quote</Button>
				</Link>
			</div>

			<div className="space-y-4">
				{person.quotes.length === 0 ? (
					<p className="text-gray-500">No quotes yet.</p>
				) : (
					person.quotes.map((quote) => (
						<QuoteCard
							key={quote.id}
							quote={quote}
							personId={person.id}
						/>
					))
				)}
			</div>
		</div>
	)
}

