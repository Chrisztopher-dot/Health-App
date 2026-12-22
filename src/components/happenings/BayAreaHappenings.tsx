import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import {
  UserProfile,
  BayAreaEvent,
  BayAreaCategory,
  BayAreaRegion,
  GlobalContinent,
  ReminderItem,
} from '../../types/health';
import { HealthStorageService } from '../../services/healthStorage';
import {
  LocationService,
  GLOBAL_CITY_HUBS,
  CONTINENT_OPTIONS,
  ResolvedLocation,
} from '../../services/locationService';
import { SpeechService } from '../../services/speechService';
import { t } from '../../services/i18nService';
import {
  Globe,
  MapPin,
  Navigation,
  Calendar,
  Clock,
  Plus,
  Sparkles,
  Mic,
  MicOff,
  Volume2,
  Bookmark,
  BookmarkCheck,
  BellPlus,
  Search,
  Check,
  RefreshCw,
  Sun,
  ShieldCheck,
  Ticket,
  Image as ImageIcon,
  X,
  Loader2,
  AlertCircle,
  Map as MapIcon,
  LayoutGrid,
} from 'lucide-react';

const GlobalEventsMap = lazy(() =>
  import('./GlobalEventsMap').then((m) => ({ default: m.GlobalEventsMap }))
);

interface BayAreaHappeningsProps {
  profile: UserProfile;
  onAddReminderSuccess?: (reminderTitle: string) => void;
}

const SF_SUBREGION_OPTIONS: { key: BayAreaRegion; label: string; icon: string }[] = [
  { key: 'all', label: 'All Bay Area', icon: '🌉' },
  { key: 'san_francisco', label: 'San Francisco', icon: '🌁' },
  { key: 'east_bay', label: 'East Bay', icon: '⛵' },
  { key: 'peninsula_south_bay', label: 'Peninsula & South Bay', icon: '🌲' },
  { key: 'north_bay_marin', label: 'North Bay / Marin', icon: '⚓' },
  { key: 'napa_sonoma', label: 'Napa & Sonoma', icon: '🍇' },
];

const CATEGORY_OPTIONS: { key: 'all' | 'this_week' | BayAreaCategory; label: string; emoji: string }[] = [
  { key: 'all', label: 'All Outings', emoji: '✨' },
  { key: 'this_week', label: "This Week's Highlights", emoji: '🌟' },
  { key: 'restaurant', label: 'Dining (Veg & Low-Salt)', emoji: '🍽️' },
  { key: 'nature_walk', label: 'Nature & Garden Walks', emoji: '🌸' },
  { key: 'farmers_market', label: 'Farmers Markets', emoji: '🥑' },
  { key: 'art_culture', label: 'Art & Culture', emoji: '🎨' },
  { key: 'music_concert', label: 'Music & Concerts', emoji: '🎵' },
  { key: 'food_festival', label: 'Food & Wine Festivals', emoji: '🌮' },
  { key: 'fair_festival', label: 'Fairs & Celebrations', emoji: '🎃' },
  { key: 'community', label: 'Community Gatherings', emoji: '🤝' },
];

type EventWithDistance = BayAreaEvent & { distanceKm?: number };

export const BayAreaHappenings: React.FC<BayAreaHappeningsProps> = ({ profile }) => {
  const [events, setEvents] = useState<BayAreaEvent[]>([]);
  const [selectedContinent, setSelectedContinent] = useState<GlobalContinent>('all');
  const [selectedCityId, setSelectedCityId] = useState<string>('all');
  const [selectedSfSubRegion, setSelectedSfSubRegion] = useState<BayAreaRegion>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'this_week' | BayAreaCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showBookmarksOnly, setShowBookmarksOnly] = useState<boolean>(false);
  const [sortByDistance, setSortByDistance] = useState<boolean>(true);
  const [useMiles, setUseMiles] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  // Geolocation State
  const [userLocation, setUserLocation] = useState<ResolvedLocation | null>(() =>
    LocationService.resolveInitialLocation(profile)
  );
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isDiscovering, setIsDiscovering] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Modal & UI State
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [addedReminderId, setAddedReminderId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [aiVoiceFeedback, setAiVoiceFeedback] = useState<string | null>(null);

  const weekInfo = useMemo(() => HealthStorageService.getCurrentWeekInfo(), []);

  // Add Outing Modal Form State
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCityId, setNewCityId] = useState<string>(userLocation?.nearestCityId || 'london');
  const [newCategory, setNewCategory] = useState<BayAreaCategory>('restaurant');
  const [newLocation, setNewLocation] = useState<string>('');
  const [newDateRange, setNewDateRange] = useState<string>('');
  const [newTime, setNewTime] = useState<string>('');
  const [newDescription, setNewDescription] = useState<string>('');
  const [newAdmission, setNewAdmission] = useState<string>('Free / Senior Discount');
  const [newSeniorNotes, setNewSeniorNotes] = useState<string>(
    'Step-free accessible entrance, flat walking paths, quiet atmosphere, low-sodium friendly'
  );
  const [newEmoji, setNewEmoji] = useState<string>('🍽️');
  const [newImageUrl, setNewImageUrl] = useState<string>('');

  useEffect(() => {
    loadEvents();
    // Auto-select miles for US users when location resolves
    if (userLocation?.country?.toLowerCase().includes('united states')) {
      setUseMiles(true);
    }
  }, []);

  // Re-sync location when profile city/coordinates change in Settings (without overriding GPS)
  useEffect(() => {
    const resolved = LocationService.resolveInitialLocation(profile);
    if (resolved && (!userLocation || userLocation.source !== 'gps')) {
      setUserLocation(resolved);
      setNewCityId(resolved.nearestCityId);
      setUseMiles(Boolean(resolved.country?.toLowerCase().includes('united states')));
    }
  }, [profile.city, profile.zipCode, profile.country, profile.latitude, profile.longitude]);

  const loadEvents = () => {
    const syncResult = HealthStorageService.syncWeeklyBayAreaEvents();
    setEvents([...syncResult.events]);
  };

  const handleDetectLocation = async () => {
    setIsLocating(true);
    setLocationError(null);
    try {
      const detected = await LocationService.detectCurrentLocation();
      setUserLocation(detected);
      setSortByDistance(true);
      setSelectedContinent('all');
      setSelectedCityId('all');
      setNewCityId(detected.nearestCityId);
      setUseMiles(Boolean(detected.country?.toLowerCase().includes('united states')));

      const nearest = LocationService.findCityById(detected.nearestCityId);
      const msg = `Located in ${detected.cityName}. Showing outings sorted nearest to you${nearest ? ` (closest hub: ${nearest.name})` : ''}.`;
      setAiVoiceFeedback(msg);
      if (profile.soundEnabled) SpeechService.speak(msg, profile.voiceSpeed);
    } catch (err: any) {
      const message =
        err?.code === 1
          ? 'Location permission denied. You can still select any city worldwide from the dropdown below.'
          : err?.message || 'Could not detect your location right now. Please select a city manually.';
      setLocationError(message);
    } finally {
      setIsLocating(false);
    }
  };

  const handleDiscoverLocalEvents = async () => {
    const targetCity =
      selectedCityId !== 'all'
        ? LocationService.findCityById(selectedCityId)?.name
        : userLocation?.cityName || profile.city?.trim();
    const targetCountry =
      selectedCityId !== 'all'
        ? LocationService.findCityById(selectedCityId)?.country
        : userLocation?.country || profile.country?.trim();
    const targetLat =
      selectedCityId !== 'all'
        ? LocationService.findCityById(selectedCityId)?.latitude
        : userLocation?.latitude;
    const targetLon =
      selectedCityId !== 'all'
        ? LocationService.findCityById(selectedCityId)?.longitude
        : userLocation?.longitude;

    if (!targetCity) {
      setLocationError('Please tap "Use My Location" or choose a city first to discover live local outings.');
      return;
    }

    setIsDiscovering(true);
    setLocationError(null);
    try {
      const res = await fetch('/api/local-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: targetCity, country: targetCountry, lat: targetLat, lon: targetLon }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || 'Live discovery unavailable right now.');
      }
      const data = await res.json();
      const rawItems = Array.isArray(data?.events) ? data.events : [];
      if (rawItems.length === 0) {
        throw new Error(`No live outings returned for ${targetCity}.`);
      }

      const validCategories: BayAreaCategory[] = [
        'restaurant',
        'food_festival',
        'art_culture',
        'music_concert',
        'farmers_market',
        'nature_walk',
        'community',
        'fair_festival',
      ];
      const nearestHub =
        targetLat != null && targetLon != null
          ? LocationService.findNearestCity(targetLat, targetLon).city
          : LocationService.matchCityFromText(targetCity);

      rawItems.forEach((item: any, idx: number) => {
        const cat = validCategories.includes(item.category) ? item.category : 'community';
        const newEv: BayAreaEvent = {
          id: `ev-custom-ai-${Date.now()}-${idx}`,
          title: String(item.title || `Local Outing in ${targetCity}`),
          category: cat,
          region: nearestHub?.id === 'sf_bay' ? 'san_francisco' : 'global',
          cityId: nearestHub?.id,
          cityName: targetCity,
          country: targetCountry || nearestHub?.country,
          continent: nearestHub?.continent,
          latitude: targetLat ?? nearestHub?.latitude,
          longitude: targetLon ?? nearestHub?.longitude,
          locationName: String(item.locationName || targetCity),
          dateRange: String(item.dateRange || 'Check local hours'),
          time: String(item.time || 'Daytime'),
          description: String(item.description || 'Senior-friendly local outing.'),
          highlights: Array.isArray(item.highlights) ? item.highlights.map(String).slice(0, 4) : ['Senior-friendly'],
          admission: String(item.admission || 'Varies'),
          emoji: String(item.emoji || '✨'),
          seniorFriendlyNotes: item.seniorFriendlyNotes ? String(item.seniorFriendlyNotes) : undefined,
          weatherTip: item.weatherTip ? String(item.weatherTip) : undefined,
          isThisWeek: true,
          weekLabel: weekInfo.thisWeekFullLabel,
        };
        HealthStorageService.addBayAreaEvent(newEv);
      });

      loadEvents();
      setSearchQuery(targetCity);
      const msg = `Discovered ${rawItems.length} live outings in ${targetCity}!`;
      setAiVoiceFeedback(msg);
      if (profile.soundEnabled) SpeechService.speak(msg, profile.voiceSpeed);
    } catch (err: any) {
      setLocationError(err?.message || 'Could not fetch live local outings right now.');
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleClearLocationFilter = () => {
    setSelectedContinent('all');
    setSelectedCityId('all');
    setSelectedSfSubRegion('all');
    setSelectedCategory('all');
    setSearchQuery('');
    setShowBookmarksOnly(false);
  };

  const handleToggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    HealthStorageService.toggleBookmarkBayAreaEvent(id);
    loadEvents();
  };

  const handleAddToReminders = (event: BayAreaEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    const todayStr = new Date().toISOString().split('T')[0];

    const newReminder: ReminderItem = {
      id: `rem-event-${Date.now()}`,
      title: `Attend ${event.title} (${event.cityName || event.locationName})`,
      priority: 'less_urgent',
      dueDate: todayStr,
      dueTime: event.time.split('–')[0].trim(),
      notes: `Location: ${event.locationName}. Admission: ${event.admission}. Tip: ${event.weatherTip || 'Enjoy the outing!'}`,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    HealthStorageService.addReminder(newReminder);
    setAddedReminderId(event.id);
    setTimeout(() => setAddedReminderId(null), 3000);

    const msg = `Added "${event.title}" to your Reminders list!`;
    setAiVoiceFeedback(msg);
    if (profile.soundEnabled) {
      SpeechService.speak(msg, profile.voiceSpeed);
    }
  };

  const handleReadAloud = (event: EventWithDistance, e: React.MouseEvent) => {
    e.stopPropagation();
    const distNote =
      event.distanceKm != null
        ? ` About ${LocationService.formatDistance(event.distanceKm, useMiles)} away.`
        : '';
    const speechText = `${event.title} in ${event.cityName || event.locationName}.${distNote} Located at ${event.locationName}. Happening ${event.dateRange}, from ${event.time}. ${event.description}. Admission is ${event.admission}. Accessibility note: ${event.seniorFriendlyNotes || 'Accessible walking paths.'}`;
    setAiVoiceFeedback(`Reading details for ${event.title}`);
    SpeechService.speak(speechText, profile.voiceSpeed);
  };

  const handleResetEvents = () => {
    const refreshed = HealthStorageService.resetBayAreaEvents();
    setEvents(refreshed);
    const msg = 'Global happenings list has been refreshed to the latest curated outings worldwide!';
    setAiVoiceFeedback(msg);
    if (profile.soundEnabled) {
      SpeechService.speak(msg, profile.voiceSpeed);
    }
  };

  const handleSaveCustomEvent = () => {
    if (!newTitle.trim()) return;
    const hub = LocationService.findCityById(newCityId) || GLOBAL_CITY_HUBS[0];

    const newEvent: BayAreaEvent = {
      id: `ev-custom-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      region: hub.id === 'sf_bay' ? 'san_francisco' : 'global',
      cityId: hub.id,
      cityName: hub.name,
      country: hub.country,
      continent: hub.continent,
      latitude: hub.latitude,
      longitude: hub.longitude,
      locationName: newLocation.trim() || `${hub.name}, ${hub.country}`,
      dateRange: newDateRange.trim() || 'Upcoming Weekend',
      time: newTime.trim() || '10:00 AM – 4:00 PM',
      description:
        newDescription.trim() || 'Accessible local outing with community, culture, and healthy dining.',
      highlights: ['Community gathering', 'Senior-friendly access', 'Local atmosphere'],
      admission: newAdmission.trim() || 'Free Public Entry',
      emoji: newEmoji.trim() || '🎉',
      imageUrl: newImageUrl.trim() || undefined,
      seniorFriendlyNotes: newSeniorNotes.trim(),
      weatherTip: 'Check local weather advisory and wear comfortable layers.',
      isBookmarked: true,
    };

    HealthStorageService.addBayAreaEvent(newEvent);
    loadEvents();

    setNewTitle('');
    setNewLocation('');
    setNewDateRange('');
    setNewTime('');
    setNewDescription('');
    setNewImageUrl('');
    setIsAddModalOpen(false);

    const msg = `Added custom outing: ${newEvent.title} in ${hub.name}`;
    setAiVoiceFeedback(msg);
    if (profile.soundEnabled) {
      SpeechService.speak(msg, profile.voiceSpeed);
    }
  };

  // Global Voice Assistant Parser
  const handleProcessVoiceCommand = (cmd: string) => {
    const lower = cmd.toLowerCase();

    if (lower.includes('near me') || lower.includes('nearby') || lower.includes('closest') || lower.includes('my location')) {
      handleDetectLocation();
      return;
    }

    // Check global cities
    const matchedCity = LocationService.matchCityFromText(lower);
    if (matchedCity) {
      setSelectedCityId(matchedCity.id);
      setSelectedContinent(matchedCity.continent);
      setSelectedSfSubRegion('all');
      setSearchQuery('');
      const feedback = `Showing curated senior-friendly outings in ${matchedCity.name}, ${matchedCity.country}!`;
      setAiVoiceFeedback(feedback);
      if (profile.soundEnabled) SpeechService.speak(feedback, profile.voiceSpeed);
      return;
    }

    if (
      lower.includes('restaurant') ||
      lower.includes('dining') ||
      lower.includes('vegetarian') ||
      lower.includes('low salt') ||
      lower.includes('low sodium') ||
      lower.includes('non salty') ||
      lower.includes('vegan')
    ) {
      setSelectedCategory('restaurant');
      setSearchQuery('');
      const feedback = 'Showing senior-friendly vegetarian and low-sodium restaurants worldwide!';
      setAiVoiceFeedback(feedback);
      if (profile.soundEnabled) SpeechService.speak(feedback, profile.voiceSpeed);
      return;
    }

    if (lower.includes('garden') || lower.includes('walk') || lower.includes('park') || lower.includes('nature')) {
      setSelectedCategory('nature_walk');
      setSearchQuery('');
      const feedback = 'Showing accessible nature and botanical garden walks worldwide!';
      setAiVoiceFeedback(feedback);
      if (profile.soundEnabled) SpeechService.speak(feedback, profile.voiceSpeed);
      return;
    }

    if (lower.includes('music') || lower.includes('concert') || lower.includes('jazz') || lower.includes('classical')) {
      setSelectedCategory('music_concert');
      setSearchQuery('');
      const feedback = 'Showing daytime music concerts and cultural recitals!';
      setAiVoiceFeedback(feedback);
      if (profile.soundEnabled) SpeechService.speak(feedback, profile.voiceSpeed);
      return;
    }

    if (lower.includes('market') || lower.includes('farmers') || lower.includes('organic') || lower.includes('produce')) {
      setSelectedCategory('farmers_market');
      setSearchQuery('');
      const feedback = 'Showing organic farmers markets around the world!';
      setAiVoiceFeedback(feedback);
      if (profile.soundEnabled) SpeechService.speak(feedback, profile.voiceSpeed);
      return;
    }

    if (lower.includes('this week') || lower.includes('weekend')) {
      setSelectedCategory('this_week');
      setSearchQuery('');
      const feedback = "Showing this week's highlighted outings!";
      setAiVoiceFeedback(feedback);
      if (profile.soundEnabled) SpeechService.speak(feedback, profile.voiceSpeed);
      return;
    }

    setSearchQuery(cmd);
    const feedback = `Searching global happenings for "${cmd}"`;
    setAiVoiceFeedback(feedback);
    if (profile.soundEnabled) SpeechService.speak(feedback, profile.voiceSpeed);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      SpeechService.stopListening();
      setIsListening(false);
      return;
    }

    setIsListening(true);
    setAiVoiceFeedback('Listening... Say "Near me", "Tokyo", "Berlin", "Low-salt dining", or "Gardens"...');

    SpeechService.startListening(
      (text, isFinal) => {
        if (isFinal) {
          setIsListening(false);
          handleProcessVoiceCommand(text);
        }
      },
      () => setIsListening(false),
      () => setIsListening(false)
    );
  };

  // Enrich events with distance when userLocation is available
  const enrichedEvents: EventWithDistance[] = useMemo(() => {
    return events.map((ev) => {
      if (
        userLocation &&
        ev.latitude != null &&
        ev.longitude != null
      ) {
        return {
          ...ev,
          distanceKm: LocationService.calculateDistanceKm(
            userLocation.latitude,
            userLocation.longitude,
            ev.latitude,
            ev.longitude
          ),
        };
      }
      return ev;
    });
  }, [events, userLocation]);

  // Sorted city hubs for dropdown (nearest first if geolocated)
  const availableCities = useMemo(() => {
    const list = GLOBAL_CITY_HUBS.filter(
      (c) => selectedContinent === 'all' || c.continent === selectedContinent
    ).map((c) => ({
      ...c,
      distanceKm: userLocation
        ? LocationService.calculateDistanceKm(
            userLocation.latitude,
            userLocation.longitude,
            c.latitude,
            c.longitude
          )
        : undefined,
    }));

    if (userLocation) {
      list.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }
    return list;
  }, [selectedContinent, userLocation]);

  // Filtered & Sorted Events
  const filteredEvents: EventWithDistance[] = useMemo(() => {
    const list = enrichedEvents.filter((ev) => {
      if (selectedContinent !== 'all' && ev.continent && ev.continent !== selectedContinent) {
        return false;
      }

      if (selectedCityId !== 'all' && ev.cityId !== selectedCityId) {
        return false;
      }

      if (selectedCityId === 'sf_bay' && selectedSfSubRegion !== 'all' && ev.region !== selectedSfSubRegion) {
        return false;
      }

      if (selectedCategory === 'this_week') {
        if (!ev.isThisWeek) return false;
      } else if (selectedCategory !== 'all' && ev.category !== selectedCategory) {
        return false;
      }

      if (showBookmarksOnly && !ev.isBookmarked) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = ev.title.toLowerCase().includes(q);
        const matchLoc = ev.locationName.toLowerCase().includes(q);
        const matchCity = (ev.cityName || '').toLowerCase().includes(q);
        const matchCountry = (ev.country || '').toLowerCase().includes(q);
        const matchDesc = ev.description.toLowerCase().includes(q);
        const matchHighlights = ev.highlights.some((h) => h.toLowerCase().includes(q));
        if (!matchTitle && !matchLoc && !matchCity && !matchCountry && !matchDesc && !matchHighlights) {
          return false;
        }
      }

      return true;
    });

    if (sortByDistance && userLocation) {
      return [...list].sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }
    return list;
  }, [
    enrichedEvents,
    selectedContinent,
    selectedCityId,
    selectedSfSubRegion,
    selectedCategory,
    showBookmarksOnly,
    searchQuery,
    sortByDistance,
    userLocation,
  ]);

  const bookmarkedCount = events.filter((e) => e.isBookmarked).length;
  const activeLocationLabel = userLocation
    ? `${userLocation.cityName}${userLocation.country ? `, ${userLocation.country}` : ''}`
    : profile.city?.trim() || 'Worldwide (No GPS yet)';

  return (
    <div className="max-w-6xl mx-auto my-3 sm:my-6 space-y-4 sm:space-y-6 animate-fadeIn">
      {/* Main Glassmorphic Container Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 md:p-8 backdrop-blur-md shadow-2xl space-y-6 text-white">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-xs">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>{activeLocationLabel}</span>
              </span>
              <span className="text-xs font-black text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>{weekInfo.thisWeekFullLabel}</span>
              </span>
              <span className="text-xs font-bold text-slate-400 bg-slate-800/80 border border-slate-700/60 px-2.5 py-1 rounded-full">
                {GLOBAL_CITY_HUBS.length} Major Cities • {events.length} Outings
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center">
                <Globe className="w-6 h-6 sm:w-7 sm:h-7 text-amber-400" />
              </div>
              <span>{t(profile.language, 'globalHappenings')}</span>
            </h2>

            <p className="text-xs sm:text-sm font-medium text-slate-300 max-w-3xl leading-relaxed">
              Discover senior-friendly vegetarian &amp; low-sodium dining, botanical gardens, farmers markets, concerts, and cultural outings across major societies worldwide — automatically sorted by distance from your location.
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto self-stretch md:self-center">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex-1 md:flex-initial px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950" />
              <span>{t(profile.language, 'addOuting')}</span>
            </button>

            <button
              onClick={handleResetEvents}
              className="p-2.5 sm:p-3 rounded-2xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
              title="Refresh / Sync Global Events"
            >
              <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Geolocation Controls Bar */}
        <div className="bg-slate-950/75 border border-slate-800 rounded-2xl p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
            <button
              onClick={handleDetectLocation}
              disabled={isLocating}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all cursor-pointer whitespace-nowrap"
            >
              {isLocating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Navigation className="w-4 h-4" />
              )}
              <span>{isLocating ? 'Detecting...' : t(profile.language, 'useMyLocation')}</span>
            </button>

            <select
              value={selectedCityId}
              onChange={(e) => {
                setSelectedCityId(e.target.value);
                setSelectedSfSubRegion('all');
              }}
              aria-label="Select City"
              className="flex-1 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 font-bold bg-slate-900 text-white focus:border-amber-500 focus:outline-none cursor-pointer"
            >
              <option value="all">
                🌍 All Worldwide Cities ({availableCities.length} metro hubs)
              </option>
              {availableCities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.name}, {c.country}
                  {c.distanceKm != null
                    ? ` — ${LocationService.formatDistance(c.distanceKm, useMiles)} away`
                    : ''}
                </option>
              ))}
            </select>

            <button
              onClick={handleDiscoverLocalEvents}
              disabled={isDiscovering}
              className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-60 text-amber-300 border border-amber-500/40 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
              title="Use AI to discover senior-friendly outings and low-salt dining in your exact city"
            >
              {isDiscovering ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{isDiscovering ? 'Finding...' : t(profile.language, 'discoverLiveLocal')}</span>
            </button>

            <div className="flex items-center gap-2">
              {userLocation && (
                <button
                  onClick={() => setSortByDistance((v) => !v)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer whitespace-nowrap ${
                    sortByDistance
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {sortByDistance ? 'Nearest First ✓' : 'Sort: Nearest'}
                </button>
              )}

              <button
                onClick={() => setUseMiles((v) => !v)}
                className="px-3 py-2.5 rounded-xl text-xs font-black bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
                title="Switch distance unit"
              >
                {useMiles ? 'mi' : 'km'}
              </button>

              <button
                onClick={() => setViewMode((v) => (v === 'grid' ? 'map' : 'grid'))}
                className={`px-3 py-2.5 rounded-xl text-xs font-black border flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-all ${
                  viewMode === 'map'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                }`}
                title="Toggle interactive map view"
              >
                {viewMode === 'map' ? <LayoutGrid className="w-3.5 h-3.5" /> : <MapIcon className="w-3.5 h-3.5" />}
                <span>{viewMode === 'map' ? t(profile.language, 'gridView') : t(profile.language, 'mapView')}</span>
              </button>
            </div>
          </div>

          {locationError && (
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-2 rounded-xl">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{locationError}</span>
            </div>
          )}

          {/* Continent / Region Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {CONTINENT_OPTIONS.map((cont) => (
                <button
                  key={cont.key}
                  onClick={() => {
                    setSelectedContinent(cont.key);
                    setSelectedCityId('all');
                    setSelectedSfSubRegion('all');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                    selectedContinent === cont.key
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800'
                  }`}
                >
                  <span>{cont.emoji}</span>
                  <span>{cont.label}</span>
                </button>
              ))}
            </div>
            <span className="text-xs font-black text-amber-400">
              {filteredEvents.length} {filteredEvents.length === 1 ? 'Outing' : 'Outings'} Matching
            </span>
          </div>

          {/* Optional Bay Area sub-region pills when San Francisco Bay Area is selected */}
          {selectedCityId === 'sf_bay' && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 mr-1">Bay Area neighborhood:</span>
              {SF_SUBREGION_OPTIONS.map((reg) => (
                <button
                  key={reg.key}
                  onClick={() => setSelectedSfSubRegion(reg.key)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    selectedSfSubRegion === reg.key
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:text-white'
                  }`}
                >
                  <span>{reg.icon}</span>
                  <span>{reg.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search Bar & Saved Bookmarks Toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any city (Tokyo, Berlin, London, NYC, Sydney...), dining, gardens, concerts..."
              className="w-full text-xs sm:text-sm pl-11 pr-10 py-3 rounded-2xl border border-slate-800 focus:border-amber-500 focus:outline-none font-semibold bg-slate-950 text-white placeholder:text-slate-500 shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3.5 text-xs font-bold text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <button
            onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
            className={`px-4 py-3 rounded-2xl font-black text-xs sm:text-sm border transition-all flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer ${
              showBookmarksOnly
                ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${showBookmarksOnly ? 'fill-slate-950' : ''}`} />
            <span>{t(profile.language, 'savedOutings')} ({bookmarkedCount})</span>
          </button>
        </div>

        {/* AI Voice Concierge Banner */}
        <div className="bg-gradient-to-r from-amber-950/60 via-slate-950/80 to-amber-950/60 border border-amber-500/30 text-white rounded-2xl p-3 sm:p-3.5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={handleToggleVoice}
              className={`p-2 sm:p-2.5 rounded-xl transition-all flex-shrink-0 cursor-pointer ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse shadow-md ring-2 ring-rose-400'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-amber-300 border border-amber-500/40'
              }`}
              title="Ask AI by voice"
            >
              {isListening ? <MicOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Mic className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 animate-pulse" />
                <button
                  onClick={() =>
                    SpeechService.speak(
                      aiVoiceFeedback || 'Try saying "Near me", "London", "Tokyo", or "Low-salt dining"',
                      profile.voiceSpeed
                    )
                  }
                  className="p-1 rounded-lg hover:bg-slate-800 text-amber-300 hover:text-white transition-colors cursor-pointer"
                  title="Listen"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <h4 className="font-black text-xs sm:text-sm tracking-tight truncate text-amber-300">
                  Global Voice Guide
                </h4>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 font-medium truncate">
                {aiVoiceFeedback || 'Ask e.g. "Near me", "Berlin", "Tokyo", or "Low-salt dining"'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => handleProcessVoiceCommand('near me')}
              className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 text-[11px] sm:text-xs font-black transition-all whitespace-nowrap shadow-sm hover:bg-emerald-300 cursor-pointer"
            >
              "📍 Near Me"
            </button>
            <button
              onClick={() => setSelectedCategory('this_week')}
              className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] sm:text-xs font-black transition-all whitespace-nowrap shadow-sm hover:bg-amber-300 cursor-pointer"
            >
              "🌟 This Week"
            </button>
            <button
              onClick={() => handleProcessVoiceCommand('vegetarian restaurants low sodium')}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap border border-amber-400/40 text-amber-200 cursor-pointer"
            >
              "🍽️ Low-Salt Dining"
            </button>
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black transition-all whitespace-nowrap flex items-center gap-1.5 flex-shrink-0 cursor-pointer ${
                selectedCategory === cat.key
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Interactive Map View */}
        {viewMode === 'map' && filteredEvents.length > 0 && (
          <Suspense
            fallback={
              <div className="h-[420px] rounded-3xl border border-slate-800 bg-slate-950/70 flex items-center justify-center text-slate-400 text-sm font-bold">
                Loading interactive map...
              </div>
            }
          >
            <GlobalEventsMap
              events={filteredEvents}
              userLocation={userLocation}
              useMiles={useMiles}
            />
          </Suspense>
        )}

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <div className="bg-slate-950/70 rounded-3xl border border-slate-800 p-10 sm:p-12 text-center space-y-3 shadow-inner">
            <Globe className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-xl font-black text-white">No Outings Match Your Filters</h3>
            <p className="text-xs sm:text-sm font-medium text-slate-400 max-w-md mx-auto">
              Try switching to All Worldwide, adjusting your search, or add your own local outing.
            </p>
            <button
              onClick={handleClearLocationFilter}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-colors cursor-pointer"
            >
              Show All Worldwide Outings
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {filteredEvents.map((ev) => {
              const isAdded = addedReminderId === ev.id;
              const cityLabel = ev.cityName
                ? `${ev.cityName}${ev.country ? `, ${ev.country}` : ''}`
                : ev.region.replace(/_/g, ' ');

              return (
                <div
                  key={ev.id}
                  className="bg-slate-950/70 rounded-3xl border border-slate-800 hover:border-amber-500/60 overflow-hidden shadow-md hover:shadow-xl transition-all flex flex-col justify-between group"
                >
                  {ev.imageUrl ? (
                    <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-950">
                      <img
                        src={ev.imageUrl}
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none" />

                      <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xl bg-slate-950/80 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-slate-700 shadow-md">
                            {ev.emoji}
                          </span>
                          {ev.distanceKm != null && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/90 text-slate-950 shadow-md">
                              {LocationService.formatDistance(ev.distanceKm, useMiles)} away
                            </span>
                          )}
                          {ev.isThisWeek && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950 shadow-md">
                              🌟 This Week
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-500 text-slate-950 shadow-md capitalize">
                            {ev.category.replace(/_/g, ' ')}
                          </span>
                        </div>

                        <button
                          onClick={(e) => handleToggleBookmark(ev.id, e)}
                          className={`p-2.5 rounded-xl transition-all backdrop-blur-md shadow-md cursor-pointer ${
                            ev.isBookmarked
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-950/80 hover:bg-slate-900 text-slate-300 border border-slate-700'
                          }`}
                          title={ev.isBookmarked ? 'Saved to Bookmarks' : 'Bookmark Outing'}
                        >
                          {ev.isBookmarked ? (
                            <BookmarkCheck className="w-4 h-4 fill-slate-950 text-slate-950" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-white text-xs font-bold z-10">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] border border-slate-700 text-slate-200 truncate">
                          📍 {cityLabel}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] font-black text-amber-300 border border-amber-500/30 whitespace-nowrap">
                          {ev.admission}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-2xl">{ev.emoji}</span>
                          {ev.distanceKm != null && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                              {LocationService.formatDistance(ev.distanceKm, useMiles)} away
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 capitalize">
                            {ev.category.replace(/_/g, ' ')}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                            {cityLabel}
                          </span>
                        </div>
                        <button
                          onClick={(e) => handleToggleBookmark(ev.id, e)}
                          className={`p-2 rounded-xl transition-colors cursor-pointer ${
                            ev.isBookmarked
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-400'
                          }`}
                          title={ev.isBookmarked ? 'Saved to Bookmarks' : 'Bookmark Event'}
                        >
                          {ev.isBookmarked ? (
                            <BookmarkCheck className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <h3 className="text-lg sm:text-xl font-black text-white leading-tight">
                        {ev.title}
                      </h3>

                      <div className="space-y-1.5 text-xs sm:text-sm font-semibold text-slate-300 bg-slate-900/90 p-3.5 rounded-2xl border border-slate-800">
                        <div className="flex items-center gap-2 text-amber-300 font-bold">
                          <Calendar className="w-4 h-4 text-amber-400 flex-shrink-0" />
                          <span>{ev.dateRange}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-300">
                          <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          <span>{ev.time}</span>
                        </div>
                        <div className="flex items-start gap-2 text-slate-200">
                          <MapPin className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                          <span>{ev.locationName}</span>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
                        {ev.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ev.highlights.map((h, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20"
                          >
                            ✓ {h}
                          </span>
                        ))}
                      </div>

                      <div className="space-y-1.5 pt-2">
                        {ev.seniorFriendlyNotes && (
                          <div className="flex items-start gap-1.5 text-[11px] sm:text-xs font-semibold text-emerald-300 bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-500/30">
                            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-white">Senior Access:</strong> {ev.seniorFriendlyNotes}
                            </span>
                          </div>
                        )}
                        {ev.weatherTip && (
                          <div className="flex items-start gap-1.5 text-[11px] sm:text-xs font-medium text-slate-300 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                            <Sun className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-white">Weather Tip:</strong> {ev.weatherTip}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-3.5 border-t border-slate-800/80 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                        <div className="flex items-center gap-1.5 text-amber-300">
                          <Ticket className="w-4 h-4 text-amber-400" />
                          <span>{ev.admission}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleAddToReminders(ev, e)}
                          className={`flex-1 py-2.5 px-3.5 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                              : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-4 h-4 text-slate-950" />
                              <span>Added to Reminders!</span>
                            </>
                          ) : (
                            <>
                              <BellPlus className="w-4 h-4 text-slate-950" />
                              <span>Add to Reminders</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={(e) => handleReadAloud(ev, e)}
                          className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors flex-shrink-0 cursor-pointer"
                          title="Read event aloud"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Custom Outing Modal */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 shadow-2xl rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 animate-fadeIn max-h-[90vh] overflow-y-auto text-white">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                  <Globe className="w-6 h-6 text-amber-400" />
                  <span>Add Local or Global Outing</span>
                </h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-black text-slate-300 mb-1">
                    Event Title / Restaurant Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Botanical Garden Morning Walk"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-slate-300 mb-1">
                      City / Society
                    </label>
                    <select
                      value={newCityId}
                      onChange={(e) => setNewCityId(e.target.value)}
                      className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 cursor-pointer"
                    >
                      {GLOBAL_CITY_HUBS.map((hub) => (
                        <option key={hub.id} value={hub.id}>
                          {hub.emoji} {hub.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-300 mb-1">
                      Category
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as BayAreaCategory)}
                      className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 cursor-pointer"
                    >
                      <option value="restaurant">Healthy Restaurant 🍽️</option>
                      <option value="nature_walk">Nature &amp; Garden Walk 🌸</option>
                      <option value="farmers_market">Farmers Market 🥑</option>
                      <option value="art_culture">Art &amp; Culture 🎨</option>
                      <option value="music_concert">Music &amp; Concert 🎵</option>
                      <option value="food_festival">Food &amp; Wine Festival 🌮</option>
                      <option value="fair_festival">Fair &amp; Celebration 🎃</option>
                      <option value="community">Community Gathering 🤝</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-300 mb-1">Emoji Icon</label>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {['🍽️', '🌿', '🥑', '🥗', '🍱', '🌱', '🍵', '🎵', '🎨', '🌸', '🏛️', '🌍', '🤝'].map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setNewEmoji(em)}
                        className={`p-1.5 sm:p-2 rounded-xl text-lg border transition-all cursor-pointer ${
                          newEmoji === em
                            ? 'bg-amber-500/30 border-amber-400 ring-2 ring-amber-400/40 scale-110'
                            : 'bg-slate-950 hover:bg-slate-800 border-slate-800'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-300 mb-1">
                    Address / Neighborhood
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. City Park Pavilion, Central District"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-slate-300 mb-1">Date / Schedule</label>
                    <input
                      type="text"
                      placeholder="e.g. Saturdays"
                      value={newDateRange}
                      onChange={(e) => setNewDateRange(e.target.value)}
                      className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-300 mb-1">Time</label>
                    <input
                      type="text"
                      placeholder="e.g. 9:00 AM – 12:00 PM"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-300 mb-1">Admission</label>
                  <input
                    type="text"
                    placeholder="e.g. Free Entry / Senior Rate"
                    value={newAdmission}
                    onChange={(e) => setNewAdmission(e.target.value)}
                    className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-300 mb-1">Description</label>
                  <textarea
                    rows={2}
                    placeholder="What makes this outing enjoyable and accessible..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 resize-none focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-300 mb-1">
                    Senior Accessibility Notes
                  </label>
                  <input
                    type="text"
                    value={newSeniorNotes}
                    onChange={(e) => setNewSeniorNotes(e.target.value)}
                    className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-300 mb-1 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                    <span>Photo URL (Optional)</span>
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-700 font-semibold bg-slate-950 text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 font-bold text-slate-300 hover:text-white hover:bg-slate-800 text-xs sm:text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCustomEvent}
                  disabled={!newTitle.trim()}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4 text-slate-950" />
                  <span>Save Outing</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
