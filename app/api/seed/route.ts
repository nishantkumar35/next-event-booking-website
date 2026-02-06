import { NextResponse } from "next/server";
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';
import connectDB from "@/lib/mongodb";
import Event from '@/database/event_model';

const eventsData = [
  {
    "title": "AWS re:Invent 2025",
    "description": "Amazon’s flagship cloud conference covering infrastructure, serverless, AI/ML, and security at scale.",
    "overview": "AWS re:Invent brings together builders and enterprises to explore new AWS services and architectural patterns.",
    "imagePath": "C:\\Users\\nk009\\Downloads\\1.jpg",
    "venue": "The Venetian Convention Center",
    "location": "Las Vegas, NV",
    "date": "2025-11-25",
    "time": "09:00",
    "mode": "In-Person",
    "audience": "Cloud architects, DevOps engineers, security professionals, data engineers",
    "agenda": [
      "09:00 AM - 10:00 AM | Keynote",
      "10:15 AM - 11:30 AM | Breakouts",
      "11:45 AM - 01:00 PM | Expo",
      "02:00 PM - 04:00 PM | Labs"
    ],
    "organizer": "Amazon Web Services",
    "tags": ["AWS", "Serverless", "Security", "Data"]
  },
  {
    "title": "Microsoft Ignite 2025",
    "description": "Microsoft’s annual tech event focused on Azure, AI, and enterprise productivity.",
    "overview": "Ignite showcases innovations across Azure cloud, AI copilots, and developer tooling.",
    "imagePath": "C:\\Users\\nk009\\Downloads\\2.jpg",
    "venue": "Seattle Convention Center",
    "location": "Seattle, WA",
    "date": "2025-10-14",
    "time": "08:45",
    "mode": "Hybrid (In-Person & Online)",
    "audience": "Azure engineers, developers, security analysts",
    "agenda": [
      "08:45 AM | Keynote",
      "10:00 AM | AI & Security",
      "01:00 PM | Demos",
      "03:00 PM | Workshops"
    ],
    "organizer": "Microsoft",
    "tags": ["Azure", "AI", "Security", "DevOps"]
  },
  {
    "title": "KubeCon Europe 2025",
    "description": "The premier conference for Kubernetes and cloud-native ecosystems.",
    "overview": "KubeCon gathers contributors and adopters to discuss Kubernetes and platform engineering.",
    "imagePath": "C:\\Users\\nk009\\Downloads\\3.jpg",
    "venue": "RAI Amsterdam",
    "location": "Amsterdam, NL",
    "date": "2025-03-20",
    "time": "09:30",
    "mode": "In-Person",
    "audience": "Platform engineers, SREs, DevOps teams",
    "agenda": [
      "09:30 AM | Kubernetes Roadmap",
      "11:00 AM | Observability",
      "01:30 PM | Summit",
      "03:30 PM | Networking"
    ],
    "organizer": "CNCF",
    "tags": ["Kubernetes", "Cloud Native", "SRE", "DevOps"]
  },
  {
    "title": "Google I/O 2025",
    "description": "Google’s developer festival featuring Android, Web, AI, and Cloud innovations.",
    "overview": "I/O delivers announcements across Android, Web, Firebase, and AI.",
    "imagePath": "C:\\Users\\nk009\\Downloads\\4.jpg",
    "venue": "Shoreline Amphitheatre",
    "location": "Mountain View, CA",
    "date": "2025-05-15",
    "time": "10:00",
    "mode": "Hybrid (In-Person & Online)",
    "audience": "App developers, ML engineers, product teams",
    "agenda": [
      "10:00 AM | Keynote",
      "12:00 PM | Tracks",
      "02:00 PM | Workshops",
      "04:00 PM | Demos"
    ],
    "organizer": "Google",
    "tags": ["Android", "Web", "AI", "Firebase"]
  },
  {
    "title": "DockerCon 2025",
    "description": "Conference for containerization and modern app delivery with Docker.",
    "overview": "DockerCon explores container tooling and secure supply chains.",
    "imagePath": "C:\\Users\\nk009\\Downloads\\5.jpg",
    "venue": "Austin Convention Center",
    "location": "Austin, TX",
    "date": "2025-06-18",
    "time": "09:15",
    "mode": "In-Person",
    "audience": "Backend engineers, DevOps teams",
    "agenda": [
      "09:15 AM | Keynote",
      "10:30 AM | Security",
      "01:00 PM | Labs",
      "03:30 PM | Talks"
    ],
    "organizer": "Docker",
    "tags": ["Docker", "Containers", "DevOps"]
  },
  {
    "title": "React Summit 2025",
    "description": "Global gathering for React and frontend architecture.",
    "overview": "Talks on React ecosystem and performance engineering.",
    "imagePath": "C:\\Users\\nk009\\Downloads\\6.jpg",
    "venue": "Beurs van Berlage",
    "location": "Amsterdam, NL",
    "date": "2025-09-12",
    "time": "09:30",
    "mode": "In-Person",
    "audience": "Frontend engineers, JS developers",
    "agenda": [
      "09:30 AM | React Roadmap",
      "11:00 AM | Performance",
      "01:30 PM | Live Coding",
      "03:30 PM | Meetup"
    ],
    "organizer": "React Community",
    "tags": ["React", "Frontend", "JavaScript"]
  },
  {
    "title": "Black Hat USA 2025",
    "description": "Premier cybersecurity conference featuring research and training.",
    "overview": "Security professionals explore offensive and defensive techniques.",
    "imagePath": "C:\\Users\\nk009\\Downloads\\7.jpg",
    "venue": "Mandalay Bay Convention Center",
    "location": "Las Vegas, NV",
    "date": "2025-08-12",
    "time": "09:00",
    "mode": "In-Person",
    "audience": "Security engineers, researchers, CISOs",
    "agenda": [
      "09:00 AM | Keynote",
      "10:30 AM | Briefings",
      "01:30 PM | Trainings",
      "03:30 PM | Labs"
    ],
    "organizer": "Black Hat",
    "tags": ["Security", "Research", "Networking"]
  }
];

export async function GET() {
    try {
        await connectDB();
        const results = [];

        for (const event of eventsData) {
            // Check if already exists to avoid duplicates
            const existing = await Event.findOne({ title: event.title });
            if (existing) {
                results.push({ title: event.title, status: 'Skipped (Already exists)' });
                continue;
            }

            // Read image
            let imageUrl = "";
            try {
                // Read local file
                const buffer = fs.readFileSync(event.imagePath);
                
                // Upload to Cloudinary
                imageUrl = await new Promise((resolve, reject) => {
                     cloudinary.uploader.upload_stream(
                        { resource_type: 'image', folder: 'DevEvent' }, 
                        (error, result) => {
                            if (error) reject(error);
                            else resolve(result?.secure_url || "");
                        }
                    ).end(buffer);
                });

            } catch (err: any) {
                console.error(`Failed to process image for ${event.title}:`, err);
                results.push({ title: event.title, status: `Failed image upload: ${err.message}` });
                continue; // Skip this event if image fails
            }

            // Create Event
            try {
                const newEvent = await Event.create({
                    title: event.title,
                    description: event.description,
                    overview: event.overview,
                    image: imageUrl,
                    venue: event.venue,
                    location: event.location,
                    date: event.date,
                    time: event.time,
                    mode: event.mode.toLowerCase().includes('hybrid') ? 'hybrid' : 'offline', // normalize mode
                    audience: event.audience,
                    agenda: event.agenda,
                    organizer: event.organizer,
                    tags: event.tags
                });
                results.push({ title: event.title, status: 'Created' });
            } catch (err: any) {
                console.error(`Failed to create event ${event.title}:`, err);
                results.push({ title: event.title, status: `Failed db insert: ${err.message}` });
            }
        }

        return NextResponse.json({ message: 'Seeding completed', results });
    } catch (e: any) {
        console.error("Seeding error:", e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
