import Link from "next/link";
import Image from "next/image";
import {
  CalendarDays,
  Clock,
  MapPin,
} from "lucide-react";


interface Props {
    title: string;
    image: string;
    slug: string;
    location: string;
    date: string;
    time: string;
    description: string;
}

const EventCard = ({ title, image, slug, location, date, time, description }: Props) => {
    return (
        <Link href={`/events/${slug}`} id="event-card">
            <Image src={image} alt={title} width={410} height={300} className="poster" />

            <div className="flex flex-row gap-2">
                <MapPin className="w-5 h-5" />
                <p>{location}</p>
            </div>
            <div className="">
            <p className="title">{title}</p>
            <p className="description line-clamp-1">{description}</p>
            </div>

            <div className="datetime">
                <div>
                    <CalendarDays className="w-5 h-5" />
                    <p>{date}</p>
                </div>
                <div>
                    <Clock className="w-5 h-5" />
                    <p>{time} AM</p>
                </div>
            </div>
        </Link>
    )
}

export default EventCard