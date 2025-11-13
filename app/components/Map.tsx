import React from 'react'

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

	// Default center (Europe/Middle East where most saints are from)
	const center: [number, number] = [40.0, 10.0]
	const zoom = 3

	return (
		<div className="relative h-full w-full">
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

