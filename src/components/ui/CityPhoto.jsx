import cityPhotos from '../../data/cityPhotos.json';
import { CityArt } from './CityArt.jsx';

/** Only real web links go into href (the fetch script already saves Commons URLs). */
const isWebLink = (url) => typeof url === 'string' && /^https?:\/\//i.test(url);

/**
 * A real photo of the city from Wikimedia Commons, downloaded by scripts/fetch-city-photos.mjs,
 * with the author and license credit its license requires. Falls back to the drawn <CityArt>
 * for any city without a saved photo.
 *
 * @param {{ city: object, className?: string, eager?: boolean }} props  className sets the size and aspect ratio;
 *   eager loads the photo right away (for images visible as soon as the page opens)
 */
export function CityPhoto({ city, className = '', eager = false }) {
  const photo = cityPhotos[city.id];
  if (!photo) return <CityArt city={city} className={className} />;

  return (
    <figure className={`relative overflow-hidden bg-sand ${className}`}>
      <img
        src={`${import.meta.env.BASE_URL}${photo.file}`}
        alt={`View of ${city.name}, ${city.state}`}
        className="h-full w-full object-cover"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      <figcaption className="absolute right-0 bottom-0 max-w-full truncate rounded-tl-lg bg-ink/70 px-2 py-0.5 text-[10px] text-white">
        Photo:{' '}
        {isWebLink(photo.sourceUrl) ? (
          <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-sunny">
            {photo.author}
            <span className="sr-only"> on Wikimedia Commons (opens in a new tab)</span>
          </a>
        ) : (
          photo.author
        )}
        , {photo.license}
      </figcaption>
    </figure>
  );
}
