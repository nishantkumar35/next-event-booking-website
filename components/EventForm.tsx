"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function EventForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    // ✅ Convert tags (comma separated) -> JSON array
    const tagsInput = formData.get("tags") as string;
    const tagsArray = tagsInput
      .split(",")
      .map(tag => tag.trim())
      .filter(Boolean);

    formData.set("tags", JSON.stringify(tagsArray));

    // ✅ Convert agenda (line by line) -> JSON array
    const agendaInput = formData.get("agenda") as string;
    const agendaArray = agendaInput
      .split("\n")
      .map(item => item.trim())
      .filter(Boolean);

    formData.set("agenda", JSON.stringify(agendaArray));

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-4xl bg-dark-100 border border-border rounded-2xl shadow-xl p-10 space-y-8"
      >
        <div>
          <h1 className="text-3xl font-bold text-center">Create New Event</h1>
          <p className="text-muted-foreground text-sm mt-1 text-center">
            Fill in the details to publish a new event.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 p-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Basic Info */}
        <Section title="Basic Information">
          <Input name="title" label="Event Title" placeholder="e.g. React Conf 2024" required />
          <Textarea name="description" label="Short Description" rows={3} placeholder="Brief description of the event" required />
          <Textarea name="overview" label="Overview" rows={2} placeholder="Detailed overview of the event" required />
        </Section>

        {/* Date & Location */}
        <Section title="Date & Location">
          <div className="grid md:grid-cols-2 gap-6">
            <Input name="date" label="Date" type="date"  required />
            <Input name="time" label="Time (e.g. 10:00 AM)" placeholder="e.g. 10:00 AM" required />
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Input name="location" label="Location" placeholder="e.g. San Francisco, CA" required />
            <Input name="venue" label="Venue" placeholder="e.g. Conference Hall" required />
          </div>
        </Section>

        {/* Extra Details */}
        <Section title="Additional Details">
          <div className="grid md:grid-cols-2 gap-6">
            <Select name="mode" label="Mode" />
            <Input name="audience" label="Target Audience" placeholder="e.g. Developers, Designers" required />
          </div>
          <Input name="organizer" label="Organizer" placeholder="e.g. John Doe" required />
          <Input
            name="tags"
            label="Tags (comma separated)"
            placeholder="react, nextjs, cloud"
            required
          />
          <Textarea
            name="agenda"
            label="Agenda (one per line)"
            rows={4}
            placeholder={"Intro\nKeynote\nLunch\nWorkshop"}
            required
          />
        </Section>

        {/* Image Upload */}
        <Section title="Event Image">
          <label className="block text-sm font-medium text-muted-foreground mb-2">
            Upload Image
          </label>
          <input
            type="file"
            name="image"
            accept="image/*"
            required
            placeholder="Upload Event Image"
            className="w-full file:mr-4 file:py-2 file:px-4
                       file:rounded-lg file:border-0
                       file:bg-primary file:text-black
                       hover:file:opacity-90
                       border border-border rounded-lg p-2"
          />
        </Section>

        <button
          disabled={loading}
          className="w-full py-4 rounded-xl bg-primary text-black font-semibold text-lg hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? "Creating Event..." : "Create Event"}
        </button>
      </form>
    </div>
  );
}

/* ---------- UI Components ---------- */

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-white border-b border-border pb-2">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Input({
  name,
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="text-sm text-muted-foreground">
        {label}
      </label>
      <input
        id={name}
        name={name}
        {...props}
        className="w-full p-3 rounded-lg bg-background border border-border
                   focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  );
}

function Textarea({
  name,
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="text-sm text-muted-foreground">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        {...props}
        className="w-full p-3 rounded-lg bg-background border border-border
                   focus:outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  );
}

function Select({ name, label }: { name: string; label: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="text-sm text-muted-foreground">
        {label}
      </label>
      <select
        id={name}
        name={name}
        className="w-full p-3 rounded-lg bg-background border border-border
                   focus:outline-none focus:ring-2 focus:ring-primary"
      >
        <option value="online">Online</option>
        <option value="offline">Offline</option>
        <option value="hybrid">Hybrid</option>
      </select>
    </div>
  );
}
