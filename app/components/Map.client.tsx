import { useRef } from 'react'
import { useNavigate } from 'react-router'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'

// Fix for default marker icons in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
	iconRetinaUrl:
		'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
	iconUrl:
		'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
	shadowUrl:
		'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

interface Person {
	id: string
	name: string
	avatarUrl: string | null
	birthLat: number
	birthLng: number
	quoteCount: number
}

interface MapClientProps {
	people: Person[]
	center: [number, number]
	zoom: number
}

function PersonMarker({ person }: { person: Person }) {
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

export function MapClient({ people, center, zoom }: MapClientProps) {
	return (
		<MapContainer
			center={center}
			zoom={zoom}
			style={{ height: '100%', width: '100%' }}
			scrollWheelZoom={true}
		>
			<TileLayer
				attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
				url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
			/>
			{people.map((person) => (
				<PersonMarker key={person.id} person={person} />
			))}
		</MapContainer>
	)
}

