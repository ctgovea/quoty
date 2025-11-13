import { useState, useRef, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Input } from './ui/input.tsx'

interface Tag {
	id: string
	name: string
}

interface Person {
	id: string
	name: string
}

interface SearchAutocompleteProps {
	tags: Tag[]
	people: Person[]
}

type SearchResult = {
	type: 'tag' | 'person'
	id: string
	name: string
}

export function SearchAutocomplete({
	tags,
	people,
}: SearchAutocompleteProps) {
	const [searchTerm, setSearchTerm] = useState('')
	const [showDropdown, setShowDropdown] = useState(false)
	const [selectedIndex, setSelectedIndex] = useState(-1)
	const searchRef = useRef<HTMLDivElement>(null)
	const navigate = useNavigate()
	const [searchParams] = useSearchParams()

	// Get current filter from URL
	const currentTag = searchParams.get('tag')
	const currentPerson = searchParams.get('person')

	useEffect(() => {
		if (currentTag) {
			setSearchTerm(currentTag)
		} else if (currentPerson) {
			const person = people.find((p) => p.id === currentPerson)
			if (person) {
				setSearchTerm(person.name)
			}
		}
	}, [currentTag, currentPerson, people])

	// Filter results based on search term
	const results: SearchResult[] = []
	if (searchTerm.trim()) {
		const lowerSearch = searchTerm.toLowerCase()

		// Add matching tags
		tags
			.filter((tag) => tag.name.toLowerCase().includes(lowerSearch))
			.forEach((tag) => {
				results.push({ type: 'tag', id: tag.id, name: tag.name })
			})

		// Add matching people
		people
			.filter((person) => person.name.toLowerCase().includes(lowerSearch))
			.forEach((person) => {
				results.push({ type: 'person', id: person.id, name: person.name })
			})
	}

	// Close dropdown when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				searchRef.current &&
				!searchRef.current.contains(event.target as Node)
			) {
				setShowDropdown(false)
			}
		}

		document.addEventListener('mousedown', handleClickOutside)
		return () => {
			document.removeEventListener('mousedown', handleClickOutside)
		}
	}, [])

	const handleSelect = (result: SearchResult) => {
		setSearchTerm(result.name)
		setShowDropdown(false)

		const params = new URLSearchParams()
		if (result.type === 'tag') {
			params.set('tag', result.name)
			params.delete('person')
		} else {
			params.set('person', result.id)
			params.delete('tag')
		}
		void navigate(`/quotes?${params.toString()}`)
	}

	const handleClear = () => {
		setSearchTerm('')
		setShowDropdown(false)
		void navigate('/quotes')
	}

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'ArrowDown') {
			e.preventDefault()
			setSelectedIndex((prev) =>
				prev < results.length - 1 ? prev + 1 : prev,
			)
			setShowDropdown(true)
		} else if (e.key === 'ArrowUp') {
			e.preventDefault()
			setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1))
		} else if (e.key === 'Enter' && selectedIndex >= 0 && results[selectedIndex]) {
			e.preventDefault()
			handleSelect(results[selectedIndex])
		} else if (e.key === 'Escape') {
			setShowDropdown(false)
		}
	}

	return (
		<div ref={searchRef} className="relative w-full max-w-md">
			<div className="relative">
				<Input
					type="text"
					placeholder="Search by tag or person name..."
					value={searchTerm}
					onChange={(e) => {
						setSearchTerm(e.target.value)
						setShowDropdown(true)
						setSelectedIndex(-1)
					}}
					onFocus={() => setShowDropdown(true)}
					onKeyDown={handleKeyDown}
					className="w-full pr-10"
				/>
				{searchTerm && (
					<button
						onClick={handleClear}
						className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
						type="button"
					>
						×
					</button>
				)}
			</div>
			{showDropdown && results.length > 0 && (
				<div className="absolute z-50 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-64 overflow-y-auto">
					{results.map((result, index) => (
						<button
							key={`${result.type}-${result.id}`}
							type="button"
							onClick={() => handleSelect(result)}
							className={`w-full text-left px-4 py-2 hover:bg-violet-50 transition-colors ${
								index === selectedIndex ? 'bg-violet-100' : ''
							}`}
						>
							<div className="flex items-center gap-2">
								<span
									className={`text-xs px-2 py-0.5 rounded ${
										result.type === 'tag'
											? 'bg-violet-100 text-violet-800'
											: 'bg-blue-100 text-blue-800'
									}`}
								>
									{result.type === 'tag' ? 'Tag' : 'Person'}
								</span>
								<span className="font-medium">{result.name}</span>
							</div>
						</button>
					))}
				</div>
			)}
		</div>
	)
}

