import { Map as QuotesMap } from '#app/components/Map.tsx'
import { prisma } from '#app/utils/db.server.ts'
import { type Route } from './+types/index.ts'

export const meta: Route.MetaFunction = () => [
	{ title: 'Quotes Map | Quotes App' },
	{ name: 'description', content: 'Explore quotes from saints, church fathers, and Christians on an interactive map' },
]

export async function loader({ request }: Route.LoaderArgs) {
	const url = new URL(request.url)
	const tagFilter = url.searchParams.get('tag')

	const people = await prisma.person.findMany({
		include: {
			quotes: {
				include: {
					tags: {
						include: {
							tag: true,
						},
					},
				},
			},
		},
	})

	// Filter people by tag if provided
	let filteredPeople = people
	if (tagFilter) {
		filteredPeople = people.filter((person) =>
			person.quotes.some((quote) =>
				quote.tags.some((qt) => qt.tag.name === tagFilter),
			),
		)
	}

	const tags = await prisma.tag.findMany({
		orderBy: { name: 'asc' },
	})

	return {
		people: filteredPeople.map((person) => ({
			id: person.id,
			name: person.name,
			avatarUrl: person.avatarUrl,
			birthLat: person.birthLat,
			birthLng: person.birthLng,
			quoteCount: person.quotes.length,
		})),
		tags,
		selectedTag: tagFilter,
	}
}

export default function QuotesIndexRoute({
	loaderData,
}: Route.ComponentProps) {
	return (
		<div className="h-screen w-full relative">
			<QuotesMap
				people={loaderData.people}
				tags={loaderData.tags}
				selectedTag={loaderData.selectedTag}
			/>
			<div className="absolute right-4 top-4 z-[1000]">
				<a
					href="/quotes/add-person"
					className="bg-violet-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-violet-700 transition-colors"
				>
					Add Person
				</a>
			</div>
		</div>
	)
}

