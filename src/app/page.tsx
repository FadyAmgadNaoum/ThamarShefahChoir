"use client";

import React, { useState, useEffect } from "react";
import FooterApple from "@/components/apple/FooterApple";
import ChoirHero from "@/components/profile/ChoirHero";
import ChoirAbout from "@/components/profile/ChoirAbout";
import ChoirTimeline from "@/components/profile/ChoirTimeline";
import ChoirGallery from "@/components/profile/ChoirGallery";
import ChoirVocalSections from "@/components/profile/ChoirVocalSections";
import ChoirFeaturedHymns from "@/components/profile/ChoirFeaturedHymns";
import ChoirContact from "@/components/profile/ChoirContact";
import { ChoirProfileData, defaultChoirProfile } from "@/data/choir-profile";

export default function LandingPage() {
  const [profile, setProfile] = useState<ChoirProfileData>(defaultChoirProfile);

  const [currentUser, setCurrentUser] = useState<{
    userId: string;
    fullName: string;
    roles: string[];
    voicePart?: string;
    status: string;
  } | null>(null);

  const isAdmin = Boolean(
    currentUser?.roles?.includes("ADMIN") || currentUser?.roles?.includes("SUPER_ADMIN")
  );

  // Fetch Public Profile CMS Data
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: any) => {
        if (data?.profile) setProfile(data.profile);
      })
      .catch(() => {});
  }, []);

  // Fetch Authenticated User Info
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: any) => {
        if (data?.user) setCurrentUser(data.user);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-surface-canvas text-charcoal font-sans selection:bg-gold-200 selection:text-burgundy-900 relative">
      <main>
        {/* Choir Profile Hero with Official Logo, Motto, Verse & Action Pills */}
        <ChoirHero profile={profile} isAdmin={isAdmin} />

        {/* Spiritual Mission & Choir About Section */}
        <ChoirAbout profile={profile} />

        {/* History Milestones & 25+ Years Chronicle */}
        <ChoirTimeline history={profile.history} />

        {/* Photographic Archive & Interactive Lightbox Gallery */}
        <ChoirGallery gallery={profile.gallery} />

        {/* Four-Part Polyphonic Vocal Sections (SATB) */}
        <ChoirVocalSections sections={profile.vocalSections} />

        {/* Repertoire Highlights & Cantatas Player */}
        <ChoirFeaturedHymns hymns={profile.featuredHymns} />

        {/* Service Location, Rehearsal Schedule & Join Us */}
        <ChoirContact contact={profile.contact} />
      </main>

      {/* Liturgical Footer */}
      <FooterApple />
    </div>
  );
}
