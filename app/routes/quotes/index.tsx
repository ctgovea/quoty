import { Map as QuotesMap } from '#app/components/Map.tsx'
import { SearchAutocomplete } from '#app/components/SearchAutocomplete.tsx'
import { prisma } from '#app/utils/db.server.ts'
import { type Route } from './+types/index.ts'

export const meta: Route.MetaFunction = () => [
	{ title: 'Quotes Map | Quotes App' },
	{ name: 'description', content: 'Explore quotes from saints, church fathers, and Christians on an interactive map' },
]

export async function loader({ request }: Route.LoaderArgs) {
	const url = new URL(request.url)
	const tagFilter = url.searchParams.get('tag')
	const personFilter = url.searchParams.get('person')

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

	// Filter people by tag or person if provided
	let filteredPeople = people
	if (tagFilter) {
		filteredPeople = people.filter((person) =>
			person.quotes.some((quote) =>
				quote.tags.some((qt) => qt.tag.name === tagFilter),
			),
		)
	} else if (personFilter) {
		filteredPeople = people.filter((person) => person.id === personFilter)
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
		allPeople: people.map((person) => ({
			id: person.id,
			name: person.name,
		})),
		tags,
		selectedTag: tagFilter,
		selectedPerson: personFilter,
	}
}

export default function QuotesIndexRoute({
	loaderData,
}: Route.ComponentProps) {
	return (
		<div className="h-screen w-full relative">
			{/* Floating search box centered at top */}
			<div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-md px-4">
				<SearchAutocomplete
					tags={loaderData.tags}
					people={loaderData.allPeople}
				/>
			</div>

			{/* Full screen map */}
			<QuotesMap
				people={loaderData.people}
				tags={loaderData.tags}
				selectedTag={loaderData.selectedTag}
			/>

			{/* Floating add button in bottom right */}
			<a
				href="/quotes/add-person"
				className="absolute bottom-6 right-6 z-[1000] bg-violet-600 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg hover:bg-violet-700 transition-colors hover:scale-110"
				aria-label="Add Person"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					className="h-6 w-6"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					strokeWidth={2}
				>
					<title>Add Person</title>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						d="M12 4v16m8-8H4"
					/>
				</svg>
			</a>
		</div>
	)
}

