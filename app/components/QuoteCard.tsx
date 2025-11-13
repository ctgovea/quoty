import { Form } from 'react-router'
import { Button } from './ui/button.tsx'
import { Link } from 'react-router'

interface Quote {
	id: string
	text: string
	createdAt: Date
	updatedAt: Date
	tags: Array<{
		tag: {
			id: string
			name: string
		}
	}>
}

interface QuoteCardProps {
	quote: Quote
	personId: string
}

export function QuoteCard({ quote, personId }: QuoteCardProps) {
	return (
		<div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
			<p className="text-lg mb-4">{quote.text}</p>
			<div className="flex flex-wrap gap-2 mb-4">
				{quote.tags.map((qt) => (
					<span
						key={qt.tag.id}
						className="px-2 py-1 bg-violet-100 text-violet-800 rounded-full text-sm"
					>
						{qt.tag.name}
					</span>
				))}
			</div>
			<div className="flex gap-2">
				<Link to={`/quotes/person/${personId}/quote/${quote.id}/edit`}>
					<Button variant="outline" size="sm">
						Edit
					</Button>
				</Link>
				<Form method="post">
					<input type="hidden" name="intent" value="delete-quote" />
					<input type="hidden" name="quoteId" value={quote.id} />
					<Button type="submit" variant="destructive" size="sm">
						Delete
					</Button>
				</Form>
			</div>
		</div>
	)
}

