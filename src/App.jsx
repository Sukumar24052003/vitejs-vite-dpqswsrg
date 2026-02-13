import React, { useState, useEffect } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar';
import {
  format,
  parse,
  startOfWeek,
  getDay,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
} from 'date-fns';
import {
  Plus,
  Calendar,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
  Bell,
  BarChart3,
  Clock,
  Sparkles,
  Send,
} from 'lucide-react';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import './index.css';

const locales = { 'en-US': undefined };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

function App() {
  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('calendarEvents');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [view, setView] = useState('month');
  const [currentView, setCurrentView] = useState('calendar');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendars, setCalendars] = useState([
    { id: 'personal', name: 'Personal', color: '#3b82f6', visible: true },
    { id: 'work', name: 'Work', color: '#ef4444', visible: true },
    { id: 'family', name: 'Family', color: '#10b981', visible: true },
  ]);
  const [nlpInput, setNlpInput] = useState('');

  useEffect(() => {
    localStorage.setItem('calendarEvents', JSON.stringify(events));
  }, [events]);

  const parseNaturalLanguage = (input) => {
    const text = input.toLowerCase().trim();
    let title = text;
    let eventDate = new Date();

    const timeWords = ['at', 'on', 'tomorrow', 'next', 'today'];
    for (const word of timeWords) {
      const index = text.indexOf(word);
      if (index !== -1) {
        title = text.substring(0, index).trim();
        break;
      }
    }

    if (text.includes('tomorrow')) {
      eventDate.setDate(eventDate.getDate() + 1);
    } else if (text.includes('next week')) {
      eventDate.setDate(eventDate.getDate() + 7);
    } else if (text.includes('next monday')) {
      const today = eventDate.getDay();
      const daysUntil = (1 + 7 - today) % 7 || 7;
      eventDate.setDate(eventDate.getDate() + daysUntil);
    } else if (text.includes('next friday')) {
      const today = eventDate.getDay();
      const daysUntil = (5 + 7 - today) % 7 || 7;
      eventDate.setDate(eventDate.getDate() + daysUntil);
    }

    let hours = 9;
    let minutes = 0;
    const timePattern = /(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i;
    const timeMatch = text.match(timePattern);

    if (timeMatch) {
      hours = parseInt(timeMatch[1]);
      minutes = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
      const ampm = timeMatch[3];

      if (ampm && ampm.toLowerCase() === 'pm' && hours < 12) hours += 12;
      if (ampm && ampm.toLowerCase() === 'am' && hours === 12) hours = 0;
    } else if (text.includes('noon')) {
      hours = 12;
      minutes = 0;
    } else if (text.includes('morning')) {
      hours = 9;
    } else if (text.includes('afternoon')) {
      hours = 14;
    } else if (text.includes('evening')) {
      hours = 18;
    }

    eventDate.setHours(hours, minutes, 0, 0);
    const endDate = new Date(eventDate);
    endDate.setHours(endDate.getHours() + 1);

    let calendarId = 'personal';
    if (
      text.includes('work') ||
      text.includes('meeting') ||
      text.includes('standup')
    ) {
      calendarId = 'work';
    } else if (
      text.includes('family') ||
      text.includes('mom') ||
      text.includes('dad')
    ) {
      calendarId = 'family';
    }

    return {
      title: title.charAt(0).toUpperCase() + title.slice(1),
      start: eventDate,
      end: endDate,
      calendarId,
      description: `Created from: "${input}"`,
    };
  };

  const handleNLPSubmit = (e) => {
    e.preventDefault();
    if (nlpInput.trim()) {
      const eventData = parseNaturalLanguage(nlpInput);
      addEvent(eventData);
      setNlpInput('');
    }
  };

  const addEvent = (eventData) => {
    const newEvent = {
      id: Date.now().toString(),
      ...eventData,
      createdAt: new Date().toISOString(),
    };
    setEvents([...events, newEvent]);
  };

  const updateEvent = (eventId, updatedData) => {
    setEvents(
      events.map((event) =>
        event.id === eventId ? { ...event, ...updatedData } : event
      )
    );
  };

  const deleteEvent = (eventId) => {
    setEvents(events.filter((event) => event.id !== eventId));
    setSelectedEvent(null);
    setIsModalOpen(false);
  };

  const toggleCalendarVisibility = (calendarId) => {
    setCalendars(
      calendars.map((cal) =>
        cal.id === calendarId ? { ...cal, visible: !cal.visible } : cal
      )
    );
  };

  const visibleEvents = events.filter((event) => {
    const calendar = calendars.find((cal) => cal.id === event.calendarId);
    return calendar && calendar.visible;
  });

  const formattedEvents = visibleEvents.map((event) => {
    const calendar = calendars.find((cal) => cal.id === event.calendarId);
    return {
      ...event,
      start: new Date(event.start),
      end: new Date(event.end),
      title: event.title,
      style: { backgroundColor: calendar?.color || '#3b82f6' },
    };
  });

  const handlePrevious = () => {
    if (view === 'month') setCurrentDate(subMonths(currentDate, 1));
    else if (view === 'week') setCurrentDate(subWeeks(currentDate, 1));
    else setCurrentDate(subDays(currentDate, 1));
  };

  const handleNext = () => {
    if (view === 'month') setCurrentDate(addMonths(currentDate, 1));
    else if (view === 'week') setCurrentDate(addWeeks(currentDate, 1));
    else setCurrentDate(addDays(currentDate, 1));
  };

  const getDateDisplay = () => {
    if (view === 'month') return format(currentDate, 'MMMM yyyy');
    else if (view === 'week')
      return format(currentDate, "'Week of' MMMM d, yyyy");
    else return format(currentDate, 'MMMM d, yyyy');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <header
        style={{
          background: 'white',
          borderBottom: '1px solid #e5e7eb',
          padding: '1rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}
      >
        <h1
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#3b82f6',
            margin: 0,
            fontSize: '24px',
          }}
        >
          <Calendar size={28} />
          Enhanced Calendar
        </h1>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button
            onClick={() => setCurrentDate(new Date())}
            style={{
              padding: '0.5rem 1rem',
              background: '#f3f4f6',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Today
          </button>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              onClick={handlePrevious}
              style={{
                padding: '0.5rem',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ChevronLeft size={20} />
            </button>
            <span
              style={{
                fontWeight: 600,
                minWidth: '200px',
                textAlign: 'center',
              }}
            >
              {getDateDisplay()}
            </span>
            <button
              onClick={handleNext}
              style={{
                padding: '0.5rem',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '0.25rem',
              background: '#f3f4f6',
              padding: '0.25rem',
              borderRadius: '0.5rem',
            }}
          >
            <button
              onClick={() => setCurrentView('calendar')}
              style={{
                padding: '0.5rem 1rem',
                background:
                  currentView === 'calendar' ? '#3b82f6' : 'transparent',
                color: currentView === 'calendar' ? 'white' : 'black',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
              }}
            >
              Calendar
            </button>
            <button
              onClick={() => setCurrentView('analytics')}
              style={{
                padding: '0.5rem 1rem',
                background:
                  currentView === 'analytics' ? '#3b82f6' : 'transparent',
                color: currentView === 'analytics' ? 'white' : 'black',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              <BarChart3 size={16} />
              Analytics
            </button>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar */}
        <aside
          style={{
            width: '280px',
            background: 'white',
            borderRight: '1px solid #e5e7eb',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
            overflowY: 'auto',
          }}
        >
          <button
            onClick={() => {
              setSelectedEvent({ start: new Date(), end: new Date() });
              setIsModalOpen(true);
            }}
            style={{
              width: '100%',
              padding: '0.75rem',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              fontSize: '15px',
            }}
          >
            <Plus size={20} />
            New Event
          </button>

          <div>
            <h3
              style={{
                fontSize: '0.875rem',
                textTransform: 'uppercase',
                color: '#6b7280',
                marginBottom: '1rem',
                fontWeight: 600,
              }}
            >
              My Calendars
            </h3>
            {calendars.map((calendar) => (
              <div
                key={calendar.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.5rem',
                  borderRadius: '0.375rem',
                  marginBottom: '0.5rem',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = '#f3f4f6')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = 'transparent')
                }
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '0.25rem',
                      background: calendar.color,
                    }}
                  />
                  <span style={{ fontWeight: 500 }}>{calendar.name}</span>
                </div>
                <button
                  onClick={() => toggleCalendarVisibility(calendar.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#6b7280',
                    padding: '0.25rem',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {calendar.visible ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 'auto',
              paddingTop: '1.5rem',
              borderTop: '1px solid #e5e7eb',
            }}
          >
            <h4
              style={{
                fontSize: '14px',
                marginBottom: '0.5rem',
                fontWeight: 600,
              }}
            >
              Enhanced Calendar
            </h4>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
              Smart scheduling made easy
            </p>
            <p
              style={{
                fontSize: '12px',
                color: '#9ca3af',
                marginTop: '0.5rem',
              }}
            >
              {events.length} event{events.length !== 1 ? 's' : ''} total
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main
          style={{
            flex: 1,
            padding: '1.5rem',
            background: '#f9fafb',
            overflowY: 'auto',
          }}
        >
          {currentView === 'calendar' ? (
            <>
              {/* Natural Language Input */}
              <form
                onSubmit={handleNLPSubmit}
                style={{ marginBottom: '1.5rem' }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    background: 'white',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.75rem',
                    padding: '0.75rem 1rem',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) =>
                    (e.currentTarget.style.borderColor = '#3b82f6')
                  }
                  onBlur={(e) =>
                    (e.currentTarget.style.borderColor = '#e5e7eb')
                  }
                >
                  <Sparkles size={20} style={{ color: '#3b82f6' }} />
                  <input
                    type="text"
                    value={nlpInput}
                    onChange={(e) => setNlpInput(e.target.value)}
                    placeholder='Try "Meeting with John tomorrow at 3pm" or "Dentist next Friday at 2pm"'
                    style={{
                      flex: 1,
                      border: 'none',
                      outline: 'none',
                      fontSize: '15px',
                      background: 'transparent',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!nlpInput.trim()}
                    style={{
                      background: nlpInput.trim() ? '#3b82f6' : '#d1d5db',
                      color: 'white',
                      border: 'none',
                      padding: '0.5rem',
                      borderRadius: '0.5rem',
                      cursor: nlpInput.trim() ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </form>

              {/* View Selector */}
              <div
                style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}
              >
                {['month', 'week', 'day'].map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: view === v ? '#3b82f6' : 'white',
                      color: view === v ? 'white' : '#374151',
                      border: view === v ? 'none' : '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      textTransform: 'capitalize',
                      fontWeight: 500,
                      fontSize: '14px',
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>

              {/* Calendar */}
              <div
                style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  height: 'calc(100vh - 280px)',
                }}
              >
                <BigCalendar
                  localizer={localizer}
                  events={formattedEvents}
                  startAccessor="start"
                  endAccessor="end"
                  onSelectEvent={(event) => {
                    setSelectedEvent(event);
                    setIsModalOpen(true);
                  }}
                  onSelectSlot={({ start }) => {
                    setSelectedEvent({ start, end: start });
                    setIsModalOpen(true);
                  }}
                  selectable
                  view={view}
                  date={currentDate}
                  onNavigate={setCurrentDate}
                  eventPropGetter={(event) => ({
                    style: {
                      backgroundColor: event.style.backgroundColor,
                      borderRadius: '5px',
                      opacity: 0.8,
                      color: 'white',
                      border: '0px',
                      display: 'block',
                    },
                  })}
                  style={{ height: '100%' }}
                />
              </div>
            </>
          ) : (
            <Analytics events={events} calendars={calendars} />
          )}
        </main>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <EventModal
          event={selectedEvent}
          calendars={calendars}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedEvent(null);
          }}
          onSave={(eventData) => {
            if (selectedEvent?.id) {
              updateEvent(selectedEvent.id, eventData);
            } else {
              addEvent(eventData);
            }
            setIsModalOpen(false);
            setSelectedEvent(null);
          }}
          onDelete={selectedEvent?.id ? deleteEvent : null}
        />
      )}
    </div>
  );
}

function Analytics({ events, calendars }) {
  const stats = {
    total: events.length,
    thisWeek: events.filter((e) => {
      const eventDate = new Date(e.start);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return eventDate >= weekAgo;
    }).length,
    byCalendar: events.reduce((acc, e) => {
      acc[e.calendarId] = (acc[e.calendarId] || 0) + 1;
      return acc;
    }, {}),
    totalHours: Math.round(
      events.reduce((total, e) => {
        const duration =
          (new Date(e.end) - new Date(e.start)) / (1000 * 60 * 60);
        return total + duration;
      }, 0)
    ),
  };

  return (
    <div
      style={{
        background: 'white',
        borderRadius: '0.75rem',
        padding: '2rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      }}
    >
      <h2 style={{ fontSize: '24px', marginBottom: '2rem', fontWeight: 700 }}>
        Calendar Analytics
      </h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem',
        }}
      >
        {[
          {
            label: 'Total Events',
            value: stats.total,
            icon: Calendar,
            color: '#3b82f6',
          },
          {
            label: 'This Week',
            value: stats.thisWeek,
            icon: Clock,
            color: '#10b981',
          },
          {
            label: 'Total Hours',
            value: `${stats.totalHours}h`,
            icon: BarChart3,
            color: '#f59e0b',
          },
          {
            label: 'Avg/Day',
            value: (stats.total / 30).toFixed(1),
            icon: Bell,
            color: '#8b5cf6',
          },
        ].map((stat, i) => (
          <div
            key={i}
            style={{
              background: '#f9fafb',
              padding: '1.5rem',
              borderRadius: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                background: stat.color,
                color: 'white',
                borderRadius: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <stat.icon size={24} />
            </div>
            <div>
              <p
                style={{
                  fontSize: '13px',
                  color: '#6b7280',
                  margin: '0 0 4px 0',
                }}
              >
                {stat.label}
              </p>
              <p style={{ fontSize: '28px', fontWeight: 700, margin: 0 }}>
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3 style={{ fontSize: '18px', marginBottom: '1rem', fontWeight: 600 }}>
          Events by Calendar
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {Object.entries(stats.byCalendar).map(([calId, count]) => {
            const cal = calendars.find((c) => c.id === calId);
            const percentage = (count / stats.total) * 100;
            return (
              <div
                key={calId}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '100px 1fr 60px',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>
                  {cal?.name || calId}
                </span>
                <div
                  style={{
                    background: '#f3f4f6',
                    height: '8px',
                    borderRadius: '9999px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      background: cal?.color || '#3b82f6',
                      height: '100%',
                      width: `${percentage}%`,
                      transition: 'width 0.3s',
                    }}
                  />
                </div>
                <span style={{ textAlign: 'right', fontWeight: 600 }}>
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {stats.thisWeek > 15 && (
        <div
          style={{
            marginTop: '2rem',
            padding: '1rem 1.5rem',
            background: '#fef3c7',
            borderLeft: '4px solid #f59e0b',
            borderRadius: '0.5rem',
          }}
        >
          <strong style={{ display: 'block', marginBottom: '0.25rem' }}>
            High Meeting Load
          </strong>
          <p style={{ margin: 0, fontSize: '14px', color: '#78350f' }}>
            You have {stats.thisWeek} events this week. Consider blocking focus
            time.
          </p>
        </div>
      )}
    </div>
  );
}

function EventModal({ event, calendars, onClose, onSave, onDelete }) {
  const [formData, setFormData] = useState({
    title: event?.title || '',
    start: event?.start
      ? new Date(event.start).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16),
    end: event?.end
      ? new Date(event.end).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16),
    calendarId: event?.calendarId || 'personal',
    location: event?.location || '',
    description: event?.description || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      start: new Date(formData.start),
      end: new Date(formData.end),
    });
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white',
          borderRadius: '0.75rem',
          width: '100%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1.5rem',
            borderBottom: '1px solid #e5e7eb',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>
            {event?.id ? 'Edit Event' : 'New Event'}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              borderRadius: '0.375rem',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f4f6')}
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = 'transparent')
            }
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label
              style={{
                display: 'block',
                fontWeight: 500,
                marginBottom: '0.5rem',
                fontSize: '14px',
              }}
            >
              Event Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
              placeholder="e.g., Team Meeting"
              autoFocus
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                fontSize: '15px',
              }}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  fontWeight: 500,
                  marginBottom: '0.5rem',
                  fontSize: '14px',
                }}
              >
                Start Time *
              </label>
              <input
                type="datetime-local"
                value={formData.start}
                onChange={(e) =>
                  setFormData({ ...formData, start: e.target.value })
                }
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  fontSize: '14px',
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  fontWeight: 500,
                  marginBottom: '0.5rem',
                  fontSize: '14px',
                }}
              >
                End Time *
              </label>
              <input
                type="datetime-local"
                value={formData.end}
                onChange={(e) =>
                  setFormData({ ...formData, end: e.target.value })
                }
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label
              style={{
                display: 'block',
                fontWeight: 500,
                marginBottom: '0.5rem',
                fontSize: '14px',
              }}
            >
              Calendar
            </label>
            <select
              value={formData.calendarId}
              onChange={(e) =>
                setFormData({ ...formData, calendarId: e.target.value })
              }
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                fontSize: '15px',
              }}
            >
              {calendars.map((cal) => (
                <option key={cal.id} value={cal.id}>
                  {cal.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: 500,
                marginBottom: '0.5rem',
                fontSize: '14px',
              }}
            >
              <MapPin size={16} /> Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
              placeholder="Add location"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                fontSize: '15px',
              }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label
              style={{
                display: 'block',
                fontWeight: 500,
                marginBottom: '0.5rem',
                fontSize: '14px',
              }}
            >
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Add description"
              rows="3"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                fontSize: '15px',
                fontFamily: 'inherit',
                resize: 'vertical',
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '1.5rem',
              borderTop: '1px solid #e5e7eb',
            }}
          >
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(event.id)}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '15px',
                }}
              >
                Delete
              </button>
            )}
            <div
              style={{ display: 'flex', gap: '0.75rem', marginLeft: 'auto' }}
            >
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#f3f4f6',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '15px',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '15px',
                }}
              >
                Save Event
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
