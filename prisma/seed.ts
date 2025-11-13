import { faker } from '@faker-js/faker'
import { prisma } from '#app/utils/db.server.ts'
import { MOCK_CODE_GITHUB } from '#app/utils/providers/constants.ts'
import {
	createPassword,
	createUser,
	getNoteImages,
	getUserImages,
} from '#tests/db-utils.ts'
import { insertGitHubUser } from '#tests/mocks/github.ts'

async function seed() {
	console.log('🌱 Seeding...')
	console.time(`🌱 Database has been seeded`)

	const totalUsers = 5
	console.time(`👤 Created ${totalUsers} users...`)
	const noteImages = await getNoteImages()
	const userImages = await getUserImages()

	for (let index = 0; index < totalUsers; index++) {
		const userData = createUser()
		const user = await prisma.user.create({
			select: { id: true },
			data: {
				...userData,
				password: { create: createPassword(userData.username) },
				roles: { connect: { name: 'user' } },
			},
		})

		// Upload user profile image
		const userImage = userImages[index % userImages.length]
		if (userImage) {
			await prisma.userImage.create({
				data: {
					userId: user.id,
					objectKey: userImage.objectKey,
				},
			})
		}

		// Create notes with images
		const notesCount = faker.number.int({ min: 1, max: 3 })
		for (let noteIndex = 0; noteIndex < notesCount; noteIndex++) {
			const note = await prisma.note.create({
				select: { id: true },
				data: {
					title: faker.lorem.sentence(),
					content: faker.lorem.paragraphs(),
					ownerId: user.id,
				},
			})

			// Add images to note
			const noteImageCount = faker.number.int({ min: 1, max: 3 })
			const selectedImages = faker.helpers.arrayElements(
				noteImages,
				noteImageCount,
			)
			await Promise.all(
				selectedImages.map((noteImage) =>
					prisma.noteImage.create({
						data: {
							noteId: note.id,
							altText: noteImage.altText,
							objectKey: noteImage.objectKey,
						},
					}),
				),
			)
		}
	}
	console.timeEnd(`👤 Created ${totalUsers} users...`)

	console.time(`🐨 Created admin user "kody"`)

	const kodyImages = {
		kodyUser: { objectKey: 'user/kody.png' },
		cuteKoala: {
			altText: 'an adorable koala cartoon illustration',
			objectKey: 'kody-notes/cute-koala.png',
		},
		koalaEating: {
			altText: 'a cartoon illustration of a koala in a tree eating',
			objectKey: 'kody-notes/koala-eating.png',
		},
		koalaCuddle: {
			altText: 'a cartoon illustration of koalas cuddling',
			objectKey: 'kody-notes/koala-cuddle.png',
		},
		mountain: {
			altText: 'a beautiful mountain covered in snow',
			objectKey: 'kody-notes/mountain.png',
		},
		koalaCoder: {
			altText: 'a koala coding at the computer',
			objectKey: 'kody-notes/koala-coder.png',
		},
		koalaMentor: {
			altText:
				'a koala in a friendly and helpful posture. The Koala is standing next to and teaching a woman who is coding on a computer and shows positive signs of learning and understanding what is being explained.',
			objectKey: 'kody-notes/koala-mentor.png',
		},
		koalaSoccer: {
			altText: 'a cute cartoon koala kicking a soccer ball on a soccer field ',
			objectKey: 'kody-notes/koala-soccer.png',
		},
	}

	const githubUser = await insertGitHubUser(MOCK_CODE_GITHUB)

	const kody = await prisma.user.create({
		select: { id: true },
		data: {
			email: 'kody@kcd.dev',
			username: 'kody',
			name: 'Kody',
			password: { create: createPassword('kodylovesyou') },
			connections: {
				create: {
					providerName: 'github',
					providerId: String(githubUser.profile.id),
				},
			},
			roles: { connect: [{ name: 'admin' }, { name: 'user' }] },
		},
	})

	await prisma.userImage.create({
		data: {
			userId: kody.id,
			objectKey: kodyImages.kodyUser.objectKey,
		},
	})

	// Create Kody's notes
	const kodyNotes = [
		{
			id: 'd27a197e',
			title: 'Basic Koala Facts',
			content:
				'Koalas are found in the eucalyptus forests of eastern Australia. They have grey fur with a cream-coloured chest, and strong, clawed feet, perfect for living in the branches of trees!',
			images: [kodyImages.cuteKoala, kodyImages.koalaEating],
		},
		{
			id: '414f0c09',
			title: 'Koalas like to cuddle',
			content:
				'Cuddly critters, koalas measure about 60cm to 85cm long, and weigh about 14kg.',
			images: [kodyImages.koalaCuddle],
		},
		{
			id: '260366b1',
			title: 'Not bears',
			content:
				"Although you may have heard people call them koala 'bears', these awesome animals aren't bears at all – they are in fact marsupials. A group of mammals, most marsupials have pouches where their newborns develop.",
			images: [],
		},
		{
			id: 'bb79cf45',
			title: 'Snowboarding Adventure',
			content:
				"Today was an epic day on the slopes! Shredded fresh powder with my friends, caught some sick air, and even attempted a backflip. Can't wait for the next snowy adventure!",
			images: [kodyImages.mountain],
		},
		{
			id: '9f4308be',
			title: 'Onewheel Tricks',
			content:
				"Mastered a new trick on my Onewheel today called '180 Spin'. It's exhilarating to carve through the streets while pulling off these rad moves. Time to level up and learn more!",
			images: [],
		},
		{
			id: '306021fb',
			title: 'Coding Dilemma',
			content:
				"Stuck on a bug in my latest coding project. Need to figure out why my function isn't returning the expected output. Time to dig deep, debug, and conquer this challenge!",
			images: [kodyImages.koalaCoder],
		},
		{
			id: '16d4912a',
			title: 'Coding Mentorship',
			content:
				"Had a fantastic coding mentoring session today with Sarah. Helped her understand the concept of recursion, and she made great progress. It's incredibly fulfilling to help others improve their coding skills.",
			images: [kodyImages.koalaMentor],
		},
		{
			id: '3199199e',
			title: 'Koala Fun Facts',
			content:
				"Did you know that koalas sleep for up to 20 hours a day? It's because their diet of eucalyptus leaves doesn't provide much energy. But when I'm awake, I enjoy munching on leaves, chilling in trees, and being the cuddliest koala around!",
			images: [],
		},
		{
			id: '2030ffd3',
			title: 'Skiing Adventure',
			content:
				'Spent the day hitting the slopes on my skis. The fresh powder made for some incredible runs and breathtaking views. Skiing down the mountain at top speed is an adrenaline rush like no other!',
			images: [kodyImages.mountain],
		},
		{
			id: 'f375a804',
			title: 'Code Jam Success',
			content:
				'Participated in a coding competition today and secured the first place! The adrenaline, the challenging problems, and the satisfaction of finding optimal solutions—it was an amazing experience. Feeling proud and motivated to keep pushing my coding skills further!',
			images: [kodyImages.koalaCoder],
		},
		{
			id: '562c541b',
			title: 'Koala Conservation Efforts',
			content:
				"Joined a local conservation group to protect koalas and their habitats. Together, we're planting more eucalyptus trees, raising awareness about their endangered status, and working towards a sustainable future for these adorable creatures. Every small step counts!",
			images: [],
		},
		{
			id: 'f67ca40b',
			title: 'Game day',
			content:
				"Just got back from the most amazing game. I've been playing soccer for a long time, but I've not once scored a goal. Well, today all that changed! I finally scored my first ever goal.\n\nI'm in an indoor league, and my team's not the best, but we're pretty good and I have fun, that's all that really matters. Anyway, I found myself at the other end of the field with the ball. It was just me and the goalie. I normally just kick the ball and hope it goes in, but the ball was already rolling toward the goal. The goalie was about to get the ball, so I had to charge. I managed to get possession of the ball just before the goalie got it. I brought it around the goalie and had a perfect shot. I screamed so loud in excitement. After all these years playing, I finally scored a goal!\n\nI know it's not a lot for most folks, but it meant a lot to me. We did end up winning the game by one. It makes me feel great that I had a part to play in that.\n\nIn this team, I'm the captain. I'm constantly cheering my team on. Even after getting injured, I continued to come and watch from the side-lines. I enjoy yelling (encouragingly) at my team mates and helping them be the best they can. I'm definitely not the best player by a long stretch. But I really enjoy the game. It's a great way to get exercise and have good social interactions once a week.\n\nThat said, it can be hard to keep people coming and paying dues and stuff. If people don't show up it can be really hard to find subs. I have a list of people I can text, but sometimes I can't find anyone.\n\nBut yeah, today was awesome. I felt like more than just a player that gets in the way of the opposition, but an actual asset to the team. Really great feeling.\n\nAnyway, I'm rambling at this point and really this is just so we can have a note that's pretty long to test things out. I think it's long enough now... Cheers!",
			images: [kodyImages.koalaSoccer],
		},
	]

	for (const noteData of kodyNotes) {
		const note = await prisma.note.create({
			select: { id: true },
			data: {
				id: noteData.id,
				title: noteData.title,
				content: noteData.content,
				ownerId: kody.id,
			},
		})

		for (const image of noteData.images) {
			await prisma.noteImage.create({
				data: {
					noteId: note.id,
					altText: image.altText,
					objectKey: image.objectKey,
				},
			})
		}
	}

	console.timeEnd(`🐨 Created admin user "kody"`)

	console.time(`📖 Seeding quotes data...`)

	// Create tags
	const tags = [
		'faith',
		'love',
		'prayer',
		'humility',
		'virtue',
		'wisdom',
		'charity',
		'patience',
		'peace',
		'joy',
		'salvation',
		'grace',
		'mercy',
		'forgiveness',
		'holiness',
	]

	const createdTags = await Promise.all(
		tags.map((tagName) =>
			prisma.tag.upsert({
				where: { name: tagName },
				update: {},
				create: { name: tagName },
			}),
		),
	)

	// Helper function to get or create tag
	const getTag = (name: string) =>
		createdTags.find((t) => t.name === name)!

	// Sample data for saints, church fathers, and Christians
	const peopleData = [
		{
			name: 'St. Augustine of Hippo',
			avatarUrl: null,
			birthLat: 36.8065, // Thagaste (modern Souk Ahras, Algeria)
			birthLng: 7.9383,
			quotes: [
				{
					text: 'You have made us for yourself, O Lord, and our hearts are restless until they rest in you.',
					tags: ['faith', 'love', 'salvation'],
				},
				{
					text: 'Pray as though everything depended on God. Work as though everything depended on you.',
					tags: ['prayer', 'faith', 'virtue'],
				},
				{
					text: 'The confession of evil works is the first beginning of good works.',
					tags: ['humility', 'forgiveness', 'virtue'],
				},
			],
		},
		{
			name: 'St. Thomas Aquinas',
			avatarUrl: null,
			birthLat: 41.9028, // Roccasecca, Italy
			birthLng: 13.6667,
			quotes: [
				{
					text: 'Three things are necessary for the salvation of man: to know what he ought to believe; to know what he ought to desire; and to know what he ought to do.',
					tags: ['salvation', 'wisdom', 'faith'],
				},
				{
					text: 'Wonder is the desire for knowledge.',
					tags: ['wisdom', 'virtue'],
				},
				{
					text: 'The things that we love tell us what we are.',
					tags: ['love', 'virtue', 'holiness'],
				},
			],
		},
		{
			name: 'St. Teresa of Avila',
			avatarUrl: null,
			birthLat: 40.6558, // Ávila, Spain
			birthLng: -4.6994,
			quotes: [
				{
					text: 'Let nothing disturb you, let nothing frighten you. All things pass. God never changes. Patience obtains all. Whoever has God lacks nothing. God alone suffices.',
					tags: ['peace', 'patience', 'faith', 'joy'],
				},
				{
					text: 'Prayer is an act of love; words are not needed. Even if sickness distracts from thoughts, all that is needed is the will to love.',
					tags: ['prayer', 'love', 'faith'],
				},
			],
		},
		{
			name: 'St. John Chrysostom',
			avatarUrl: null,
			birthLat: 36.1911, // Antioch (modern Antakya, Turkey)
			birthLng: 36.1606,
			quotes: [
				{
					text: 'No act of virtue can be great if it is not followed by advantage for others. So, no matter how much time you spend fasting, no matter how much you sleep on a hard floor and eat ashes and sigh continually, if you do no good to others, you do nothing great.',
					tags: ['charity', 'virtue', 'love'],
				},
				{
					text: 'The rich man is not one who is in possession of much, but one who gives much.',
					tags: ['charity', 'humility', 'virtue'],
				},
			],
		},
		{
			name: 'St. Basil the Great',
			avatarUrl: null,
			birthLat: 40.6558, // Caesarea (modern Kayseri, Turkey)
			birthLng: 35.2433,
			quotes: [
				{
					text: 'A tree is known by its fruit; a man by his deeds. A good deed is never lost; he who sows courtesy reaps friendship, and he who plants kindness gathers love.',
					tags: ['virtue', 'charity', 'love'],
				},
				{
					text: 'The bread which you do not use is the bread of the hungry; the garment hanging in your wardrobe is the garment of him who is naked; the shoes that you do not wear are the shoes of the one who is barefoot; the money that you keep locked away is the money of the poor.',
					tags: ['charity', 'love', 'mercy'],
				},
			],
		},
		{
			name: 'C.S. Lewis',
			avatarUrl: null,
			birthLat: 54.5973, // Belfast, Northern Ireland
			birthLng: -5.9301,
			quotes: [
				{
					text: 'I believe in Christianity as I believe that the sun has risen: not only because I see it, but because by it I see everything else.',
					tags: ['faith', 'wisdom'],
				},
				{
					text: 'Humility is not thinking less of yourself, it is thinking of yourself less.',
					tags: ['humility', 'virtue'],
				},
				{
					text: 'You can never get a cup of tea large enough or a book long enough to suit me.',
					tags: ['joy'],
				},
			],
		},
		{
			name: 'Dietrich Bonhoeffer',
			avatarUrl: null,
			birthLat: 52.52, // Breslau (modern Wrocław, Poland)
			birthLng: 17.02,
			quotes: [
				{
					text: 'We must learn to regard people less in the light of what they do or omit to do, and more in the light of what they suffer.',
					tags: ['mercy', 'love', 'charity'],
				},
				{
					text: 'Action springs not from thought, but from a readiness for responsibility.',
					tags: ['virtue', 'faith'],
				},
				{
					text: 'The first service that one owes to others in the fellowship consists of listening to them.',
					tags: ['charity', 'humility', 'love'],
				},
			],
		},
	]

	for (const personData of peopleData) {
		const person = await prisma.person.create({
			data: {
				name: personData.name,
				avatarUrl: personData.avatarUrl,
				birthLat: personData.birthLat,
				birthLng: personData.birthLng,
			},
		})

		for (const quoteData of personData.quotes) {
			const quote = await prisma.quote.create({
				data: {
					text: quoteData.text,
					personId: person.id,
				},
			})

			// Connect tags to quote
			await Promise.all(
				quoteData.tags.map((tagName) =>
					prisma.quoteTag.create({
						data: {
							quoteId: quote.id,
							tagId: getTag(tagName).id,
						},
					}),
				),
			)
		}
	}

	console.timeEnd(`📖 Seeding quotes data...`)

	console.timeEnd(`🌱 Database has been seeded`)
}

seed()
	.catch((e) => {
		console.error(e)
		process.exit(1)
	})
	.finally(async () => {
		await prisma.$disconnect()
	})

// we're ok to import from the test directory in this file
/*
eslint
	no-restricted-imports: "off",
*/
