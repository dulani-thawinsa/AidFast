
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl } from '../../shared/api';

type Pharmacy = {
  id: string;
  pharmacyName: string;
  address: string;
  city: string;
  district: string;
  openingHours?: unknown[];
};

type PharmacyResponse = {
  success: boolean;
  message?: string;
  data: Pharmacy[];
};

const markerPositions = [
  { top: '58%', left: '38%' },
  { top: '68%', left: '51%' },
  { top: '43%', left: '65%' },
  { top: '32%', left: '27%' },
  { top: '75%', left: '75%' },
];

const Pharmacies: React.FC = () => {
  const [search, setSearch] = useState('');
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadPharmacies = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          apiUrl('/api/v1/public/pharmacies')
        );

        if (!response.ok) {
          throw new Error('Unable to retrieve pharmacies.');
        }

        const result: PharmacyResponse = await response.json();

        if (!result.success) {
          throw new Error(result.message || 'Unable to retrieve pharmacies.');
        }

        if (!cancelled) {
          setPharmacies(result.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Something went wrong while loading pharmacies.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPharmacies();

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = pharmacies.filter((pharmacy) =>
    `${pharmacy.pharmacyName} ${pharmacy.city} ${pharmacy.district} ${pharmacy.address}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  return (
    <div className="bg-white text-[#103f35]">

      <section className="bg-[#f1f8f3] py-16">
        <div className="max-w-6xl mx-auto px-6">
          <p className="uppercase tracking-widest text-xs font-bold text-emerald-700 mb-3">
            Community Directory
          </p>

          <h1 className="text-4xl font-light">
            Find a Pharmacy
          </h1>

          <p className="text-gray-500 mt-4">
            Explore approved pharmacies participating in AidFast.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12">

        <div className="max-w-5xl mx-auto flex items-center gap-4 border border-gray-200 rounded-md px-5 py-4">
          <span className="text-emerald-700" aria-hidden="true">
            &#9906;
          </span>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by pharmacy name, town, or area"
            aria-label="Search pharmacies"
            className="w-full outline-none text-gray-700 text-sm"
          />
        </div>

        <div className="mt-14">
          <h2 className="text-3xl font-light">
            Nearby Pharmacies
          </h2>

          <p className="text-gray-500 mt-2">
            {loading ? 'Loading pharmacies...' : `${filtered.length} locations found`}
          </p>
        </div>

        <div className="relative mt-10 h-[350px] md:h-[400px] rounded-xl border border-gray-300 overflow-hidden bg-[#e6eeea]">

          <svg
            viewBox="0 0 1000 450"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <path d="M-50 20 L1050 400" stroke="white" strokeWidth="22" />
            <path d="M100 500 L580 -50" stroke="white" strokeWidth="22" />
            <path d="M510 500 L560 -50" stroke="white" strokeWidth="18" />
            <path d="M820 500 L600 -50" stroke="white" strokeWidth="22" />
            <path d="M-50 280 L1050 60" stroke="white" strokeWidth="9" />
          </svg>

          {filtered.slice(0, markerPositions.length).map((pharmacy, index) => (
            <Link
              key={pharmacy.id}
              to={`/pharmacies/${pharmacy.id}`}
              title={pharmacy.pharmacyName}
              style={markerPositions[index]}
              className="absolute -translate-x-1/2 -translate-y-1/2 bg-emerald-700 text-white rounded-full w-9 h-9 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
            >
              +
            </Link>
          ))}

          <span className="absolute bottom-5 left-5 text-gray-400 text-xl">
            Gampaha
          </span>

          <span className="absolute top-4 right-4 text-xs text-gray-500 bg-white/80 px-3 py-1 rounded">
            Illustrative map — not to scale
          </span>
        </div>

        {loading && (
          <p className="text-center text-gray-500 py-10">
            Loading approved pharmacies...
          </p>
        )}

        {!loading && error && (
          <p className="text-center text-red-600 py-10">
            {error}
          </p>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            {filtered.map((pharmacy) => (
              <div
                key={pharmacy.id}
                className="border border-emerald-200 rounded-xl p-5 flex flex-col min-h-[260px]"
              >
                <div className="flex justify-end">
                  <span className="text-xs px-3 py-1 rounded-full font-semibold bg-emerald-100 text-emerald-700">
                    Approved Listing
                  </span>
                </div>

                <h3 className="text-lg font-semibold mt-2">
                  {pharmacy.pharmacyName}
                </h3>

                <p className="text-gray-500 text-xs mt-2">
                  {pharmacy.address}
                </p>

                <p className="text-sm text-gray-700 mt-2">
                  {[pharmacy.city, pharmacy.district]
                    .filter(Boolean)
                    .join(', ')}
                </p>

                {pharmacy.openingHours && pharmacy.openingHours.length > 0 && (
                  <>
                    <p className="uppercase text-xs text-gray-400 font-semibold mt-5">
                      Opening Hours
                    </p>

                    {pharmacy.openingHours.map((hour, index) => (
                      <p key={index} className="text-sm text-gray-700">
                        {typeof hour === 'string' ? hour : ''}
                      </p>
                    ))}
                  </>
                )}

                <div className="mt-auto pt-6">
                  <Link
                    to={`/pharmacies/${pharmacy.id}`}
                    className="inline-block border border-emerald-600 text-emerald-800 rounded px-4 py-2 text-xs font-semibold hover:bg-emerald-50"
                  >
                    View Pharmacy
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <p className="text-center text-gray-500 py-10">
            {pharmacies.length === 0
              ? 'No approved pharmacies are currently available.'
              : 'No pharmacies found matching your search.'}
          </p>
        )}

      </section>
    </div>
  );
};

export default Pharmacies;
