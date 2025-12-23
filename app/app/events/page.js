"use client";

import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import Button from "@/components/ui/Button";

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(null);
  const [userRegistrations, setUserRegistrations] = useState(new Set());

  useEffect(() => {
    fetchEvents();
    fetchUserRegistrations();
  }, []);

  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/events", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setEvents(data.events || []);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRegistrations = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/events/attended", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const registeredIds = new Set(
          (data.events || []).map((e) => e.event_id || e.id)
        );
        setUserRegistrations(registeredIds);
      }
    } catch (error) {
      console.error("Error fetching registrations:", error);
    }
  };

  const handleRegister = async (eventId) => {
    setRegistering(eventId);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/events/${eventId}/register`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to register for event");
        return;
      }

      alert("Successfully registered for the event!");
      setUserRegistrations((prev) => new Set([...prev, eventId]));
      fetchEvents(); // Refresh to get updated count
    } catch (error) {
      console.error("Error registering for event:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setRegistering(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      date: date.getDate(),
      month: date.toLocaleDateString("en-US", { month: "short" }),
      time: date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      full: date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    };
  };

  const isUpcoming = (dateString) => {
    return new Date(dateString) > new Date();
  };

  const upcomingEvents = events.filter((e) => isUpcoming(e.date));
  const pastEvents = events.filter((e) => !isUpcoming(e.date));

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gdsc-blue"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Events</h1>
          <p className="text-gray-600 mt-2">
            Join workshops, study jams, and meetups to earn points and connect
            with the community.
          </p>
        </div>

        {/* Upcoming Events */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">📅</span> Upcoming Events
            {upcomingEvents.length > 0 && (
              <span className="text-sm font-normal text-gray-500">
                ({upcomingEvents.length} events)
              </span>
            )}
          </h2>

          {upcomingEvents.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="text-4xl mb-3">🎉</div>
              <p className="text-gray-500">
                No upcoming events at the moment. Check back soon!
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {upcomingEvents.map((event) => {
                const dateInfo = formatDate(event.date);
                const isRegistered = userRegistrations.has(event.id);

                return (
                  <div
                    key={event.id}
                    className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-all"
                  >
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Date Box */}
                      <div className="flex-shrink-0">
                        <div className="w-20 h-20 bg-gradient-to-br from-gdsc-blue to-blue-600 rounded-xl flex flex-col items-center justify-center text-white shadow-lg">
                          <span className="text-xs uppercase font-bold opacity-80">
                            {dateInfo.month}
                          </span>
                          <span className="text-3xl font-bold">
                            {dateInfo.date}
                          </span>
                          <span className="text-xs opacity-80">
                            {dateInfo.day}
                          </span>
                        </div>
                      </div>

                      {/* Event Details */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">
                              {event.name}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                              🕐 {dateInfo.time} • {dateInfo.full}
                            </p>
                          </div>
                          {event.points > 0 && (
                            <div className="flex-shrink-0 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-bold">
                              +{event.points} XP
                            </div>
                          )}
                        </div>

                        {event.description && (
                          <p className="text-gray-600 mt-3">
                            {event.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                          <div className="text-sm text-gray-500">
                            👥 {event.registered_count || 0} registered
                          </div>
                          {isRegistered ? (
                            <div className="flex items-center gap-2 text-gdsc-green font-semibold">
                              <span>✓</span> Registered
                            </div>
                          ) : (
                            <Button
                              onClick={() => handleRegister(event.id)}
                              loading={registering === event.id}
                              disabled={registering === event.id}
                              variant="primary"
                              size="sm"
                            >
                              Register Now
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Past Events */}
        {pastEvents.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span className="text-2xl">📚</span> Past Events
              <span className="text-sm font-normal text-gray-500">
                ({pastEvents.length} events)
              </span>
            </h2>

            <div className="grid gap-4">
              {pastEvents.map((event) => {
                const dateInfo = formatDate(event.date);
                const wasRegistered = userRegistrations.has(event.id);

                return (
                  <div
                    key={event.id}
                    className="bg-gray-50 rounded-xl border border-gray-200 p-6 opacity-75"
                  >
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Date Box */}
                      <div className="flex-shrink-0">
                        <div className="w-20 h-20 bg-gray-400 rounded-xl flex flex-col items-center justify-center text-white">
                          <span className="text-xs uppercase font-bold opacity-80">
                            {dateInfo.month}
                          </span>
                          <span className="text-3xl font-bold">
                            {dateInfo.date}
                          </span>
                          <span className="text-xs opacity-80">
                            {dateInfo.day}
                          </span>
                        </div>
                      </div>

                      {/* Event Details */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-700">
                              {event.name}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                              {dateInfo.full}
                            </p>
                          </div>
                          <span className="px-3 py-1 bg-gray-200 text-gray-600 rounded-full text-sm font-medium">
                            Ended
                          </span>
                        </div>

                        {event.description && (
                          <p className="text-gray-500 mt-3">
                            {event.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                          <div className="text-sm text-gray-500">
                            👥 {event.registered_count || 0} attended
                          </div>
                          {wasRegistered && (
                            <div className="text-sm text-gray-500">
                              You attended this event
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
