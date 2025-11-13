import React from 'react'
import { useNavigate } from 'react-router'
import { SearchBar } from './SearchBar.tsx'

interface Person {
	id: string
	name: string
	avatarUrl: string | null
	birthLat: number
	birthLng: number
	quoteCount: number
}

interface Tag {
	id: string
	name: string
}

interface MapProps {
	people: Person[]
	tags: Tag[]
	selectedTag: string | null
}

export function Map({ people, tags, selectedTag }: MapProps) {
	const navigate = useNavigate()
	const [MapClient, setMapClient] = React.useState<
		React.ComponentType<{
			people: Person[]
			center: [number, number]
			zoom: number
		}> | null
	>(null)

	React.useEffect(() => {
		// Dynamically import the client-only map component
		import('./Map.client.tsx').then((mod) => {
			setMapClient(() => mod.MapClient)
		})
	}, [])

	const handleTagFilter = (tagName: string | null) => {
		const params = new URLSearchParams()
		if (tagName) {
			params.set('tag', tagName)
		}
		const query = params.toString()
		navigate(query ? `/quotes?${query}` : '/quotes')
	}

	// Default center (Europe/Middle East where most saints are from)
	const center: [number, number] = [40.0, 10.0]
	const zoom = 3

	return (
		<div className="relative h-full w-full">
			<div className="absolute left-4 top-4 z-[1000] w-64">
				<SearchBar
					tags={tags}
					selectedTag={selectedTag}
					onTagSelect={handleTagFilter}
				/>
			</div>
			{MapClient ? (
				<MapClient people={people} center={center} zoom={zoom} />
			) : (
				<div className="flex items-center justify-center h-full">
					<p className="text-gray-500">Loading map...</p>
				</div>
			)}
		</div>
	)
}

