import { useState } from 'react'
import { Button } from '#app/components/ui/button.tsx'
import { Input } from '#app/components/ui/input.tsx'

interface Tag {
	id: string
	name: string
}

interface SearchBarProps {
	tags: Tag[]
	selectedTag: string | null
	onTagSelect: (tagName: string | null) => void
}

export function SearchBar({
	tags,
	selectedTag,
	onTagSelect,
}: SearchBarProps) {
	const [searchTerm, setSearchTerm] = useState('')

	const filteredTags = tags.filter((tag) =>
		tag.name.toLowerCase().includes(searchTerm.toLowerCase()),
	)

	return (
		<div className="bg-white rounded-lg shadow-lg p-4 space-y-3">
			<div>
				<Input
					type="text"
					placeholder="Search by tag..."
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					className="w-full"
				/>
			</div>
			<div className="max-h-64 overflow-y-auto space-y-1">
				<Button
					variant={selectedTag === null ? 'default' : 'outline'}
					size="sm"
					className="w-full justify-start"
					onClick={() => onTagSelect(null)}
				>
					All Quotes
				</Button>
				{filteredTags.map((tag) => (
					<Button
						key={tag.id}
						variant={selectedTag === tag.name ? 'default' : 'outline'}
						size="sm"
						className="w-full justify-start"
						onClick={() => onTagSelect(tag.name)}
					>
						{tag.name}
					</Button>
				))}
			</div>
		</div>
	)
}

