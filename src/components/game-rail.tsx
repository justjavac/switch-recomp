import Image from "next/image";
import Link from "@/components/app-link";
import { ArrowRight, Star } from "lucide-react";
import { coverClassOf, type CardGame } from "@/lib/card-game";
import { formatStars, statuses } from "@/lib/ui-meta";
import { cn } from "@/lib/utils";

type GameRailProps = {
  id: string;
  title: string;
  hint?: string;
  href?: string;
  moreLabel?: string;
  games: CardGame[];
  className?: string;
};

function RailCard({ game }: { game: CardGame }) {
  const status = statuses[game.status];

  return (
    <Link
      href={`/games/${game.slug}`}
      prefetch={false}
      className="group w-[168px] shrink-0 snap-start rounded-xl border border-border bg-card/70 p-2 outline-none transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-card focus-visible:ring-2 focus-visible:ring-brand/50"
    >
      <span className="relative block aspect-[16/10] overflow-hidden rounded-lg">
        <span className={cn(coverClassOf(game), "absolute inset-0")} />
        <Image
          src={game.image}
          alt=""
          fill
          sizes="160px"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </span>
      <span className="mt-2 block truncate text-[12.5px] font-semibold transition-colors group-hover:text-brand">
        {game.titleZh}
      </span>
      <span className="mt-1 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
        <span className={cn("size-1.5 shrink-0 rounded-full", status.dot)} />
        <span className="truncate">{game.projectCount} 个项目</span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-0.5 tabular-nums">
          <Star className="size-2.5 fill-amber-400 text-amber-400" />
          {formatStars(game.stars)}
        </span>
      </span>
    </Link>
  );
}

export function GameRail({
  id,
  title,
  hint,
  href,
  moreLabel = "查看全部",
  games,
  className,
}: GameRailProps) {
  if (games.length === 0) return null;

  return (
    <section aria-labelledby={id} className={className}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id={id}
            className="flex items-center gap-2.5 text-[19px] font-bold tracking-tight sm:text-[21px]"
          >
            <span className="h-4 w-1.5 rounded-full bg-gradient-to-b from-brand to-brand-2" />
            {title}
          </h2>
          {hint ? (
            <p className="mt-1.5 text-[12.5px] leading-6 text-muted-foreground">
              {hint}
            </p>
          ) : null}
        </div>
        {href ? (
          <Link
            href={href}
            prefetch={false}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {moreLabel}
            <ArrowRight className="size-3" />
          </Link>
        ) : null}
      </div>
      <div className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {games.map((game) => (
          <RailCard key={game.slug} game={game} />
        ))}
      </div>
    </section>
  );
}
