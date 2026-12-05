"use client";

import { useState } from "react";
import { ChevronUp } from "lucide-react";

export interface TeamMember {
  name: string;
  bio: string;
  image: string;
}

export function TeamGrid({ members }: { members: TeamMember[] }) {
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  return (
    <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {members.map((member) => {
        const isExpanded = expandedImage === member.image;
        return (
          <article
            key={member.image}
            onClick={() =>
              setExpandedImage((prev) =>
                prev === member.image ? null : member.image
              )
            }
            className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl border border-[var(--border-color)] bg-slate-900 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            {/* Full-bleed portrait */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={member.image}
              alt={member.name}
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />

            {/* Smooth dark gradient over lower part of portrait */}
            <div
              className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent transition-all duration-300 ${
                isExpanded
                  ? "h-[78%] backdrop-blur-[2px]"
                  : "h-[42%] group-hover:h-[78%] group-hover:backdrop-blur-[2px]"
              }`}
            />

            {/* Floating Name + Hover/Tap Bio Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="mb-1.5 h-1 w-10 rounded-full bg-gradient-to-r from-[#0057B7] to-[#FFD700]" />
                  <h2 className="text-xl font-bold tracking-tight text-white drop-shadow-xs">
                    {member.name}
                  </h2>
                </div>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#FFD700] transition-transform duration-300 ${
                    isExpanded
                      ? "rotate-180"
                      : "group-hover:rotate-180"
                  }`}
                  aria-hidden="true"
                >
                  <ChevronUp className="h-4 w-4" />
                </span>
              </div>

              <div
                className={`grid transition-all duration-300 ease-out ${
                  isExpanded
                    ? "mt-3 grid-rows-[1fr] opacity-100"
                    : "mt-0 grid-rows-[0fr] opacity-0 group-hover:mt-3 group-hover:grid-rows-[1fr] group-hover:opacity-100"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="text-sm leading-relaxed text-white/90">
                    {member.bio}
                  </p>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
