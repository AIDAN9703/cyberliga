"use client";

import { useMarket } from "./market/MarketProvider";

export function FollowButton({ followKey, label }: { followKey: string; label: string }) {
  const { follows, toggleFollow, ready } = useMarket();
  const following = !!follows[followKey];
  return (
    <button
      onClick={() => toggleFollow(followKey)}
      disabled={!ready}
      className={`btn text-sm ${following ? "bg-gold text-[#1a1300]" : "btn-ghost"}`}
    >
      {following ? "★ Following" : `☆ ${label}`}
    </button>
  );
}
