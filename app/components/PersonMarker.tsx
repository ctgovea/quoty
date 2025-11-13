import { useRef } from 'react'
import { useNavigate } from 'react-router'
import { Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { cn } from '#app/utils/misc.tsx'

interface Person {
	id: string
	name: string
	avatarUrl: string | null
	birthLat: number
	birthLng: number
	quoteCount: number
}

interface PersonMarkerProps {
	person: Person
}

export function PersonMarker({ person }: PersonMarkerProps) {
	const navigate = useNavigate()
	const markerRef = useRef<L.Marker>(null)

	const handleClick = () => {
		navigate(`/quotes/person/${person.id}`)
	}

	// Create custom icon with avatar or default
	const icon = L.divIcon({
		className: 'custom-marker',
		html: `
			<div class="flex items-center justify-center rounded-full border-2 border-white bg-white shadow-lg transition-transform hover:scale-110" style="width: 40px; height: 40px; overflow: hidden;">
				${
					person.avatarUrl
						? `<img src="${person.avatarUrl}" alt="${person.name}" class="w-full h-full object-cover" />`
						: `<div class="flex items-center justify-center w-full h-full bg-violet-600 text-white font-semibold text-sm">${person.name.charAt(0)}</div>`
				}
			</div>
		`,
		iconSize: [40, 40],
		iconAnchor: [20, 20],
		popupAnchor: [0, -20],
	})

	return (
		<Marker
			ref={markerRef}
			position={[person.birthLat, person.birthLng]}
			icon={icon}
			eventHandlers={{
				click: handleClick,
			}}
		>
			<Popup>
				<div className="text-center">
					<h3 className="font-semibold text-sm mb-1">{person.name}</h3>
					<p className="text-xs text-gray-600">
						{person.quoteCount} quote{person.quoteCount !== 1 ? 's' : ''}
					</p>
					<button
						onClick={handleClick}
						className="mt-2 text-xs text-violet-600 hover:underline"
					>
						View quotes →
					</button>
				</div>
			</Popup>
		</Marker>
	)
}

