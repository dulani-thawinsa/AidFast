
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiUrl } from '../../shared/api';

type Pharmacy = {
  id: string;
  pharmacyName: string;
  address: string;
  city: string;
  district: string;
  description?: string;
  openingHours?: unknown[];
};

type PharmacyResponse = {
  success: boolean;
  message?: string;
  data: Pharmacy;
};

const ViewPharmacy: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadPharmacy = async () => {
      if (!id) {
        setError('Invalid pharmacy ID.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          apiUrl(`/api/v1/public/pharmacies/${encodeURIComponent(id)}`)
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'Unable to retrieve pharmacy details.'
          );
        }

        if (!cancelled) {
          setPharmacy(result.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Something went wrong while loading pharmacy details.'
          );
          setPharmacy(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPharmacy();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <section className="max-w-5xl mx-auto px-6 py-24 text-center">
        <p className="text-gray-500">
          Loading pharmacy details...
        </p>
      </section>
    );
  }

  if (error || !pharmacy) {
    return (
      <section className="max-w-5xl mx-auto px-6 py-24 text-center">
        <h1 className="text-3xl text-[#103f35]">
          Pharmacy Not Found
        </h1>

        <p className="text-gray-500 mt-4">
          {error || 'The pharmacy you are looking for could not be found.'}
        </p>

        <Link
          to="/pharmacies"
          className="inline-block mt-6 text-emerald-700 underline"
        >
          Back to Pharmacies
        </Link>
      </section>
    );
  }

  const location = [
    pharmacy.city,
    pharmacy.district,
    'Sri Lanka',
  ].filter(Boolean).join(', ');

  const filteredHours = (pharmacy.openingHours || []).filter(
    (hour): hour is string => typeof hour === 'string'
  );

  return (
    <div className="bg-white text-[#103f35]">

      {/* Pharmacy Information */}
      <section className="bg-[#f1f8f3] py-12">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12">

          <div>
            <p className="uppercase tracking-widest text-sm font-bold text-emerald-700 mb-4">
              Participating Pharmacy
            </p>

            <h1 className="text-4xl font-light">
              {pharmacy.pharmacyName}
            </h1>

            <p className="text-gray-500 text-sm mt-4">
              {pharmacy.address}
            </p>

            {pharmacy.description && (
              <p className="text-gray-600 text-sm mt-4 leading-relaxed">
                {pharmacy.description}
              </p>
            )}

            <div className="flex flex-wrap gap-3 mt-7">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${pharmacy.address}, ${location}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-emerald-600 text-emerald-800 px-6 py-3 rounded-md text-sm font-semibold hover:bg-emerald-50"
              >
                Get Directions
              </a>
            </div>
          </div>

          <div className="max-w-sm w-full md:ml-auto">

            <div className="border-b border-emerald-200 py-3">
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Address
              </p>
              <p className="text-gray-800 mt-1">
                {pharmacy.address}
              </p>
            </div>

            <div className="border-b border-emerald-200 py-3">
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Opening Hours
              </p>

              {filteredHours.length > 0 ? (
                filteredHours.map((hour, index) => (
                  <p key={index} className="text-gray-800 mt-1">
                    {hour}
                  </p>
                ))
              ) : (
                <p className="text-gray-500 mt-1 text-sm">
                  Opening hours not available.
                </p>
              )}
            </div>

            <div className="border-b border-emerald-200 py-3">
              <p className="text-xs uppercase text-gray-500 font-semibold">
                Location
              </p>
              <p className="text-gray-800 mt-1">
                {location}
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Public Medicine Catalogue */}
      <section className="max-w-6xl mx-auto px-6 py-14">

        <p className="uppercase tracking-widest text-xs font-bold text-emerald-700">
          Public Catalogue
        </p>

        <div className="flex flex-col md:flex-row justify-between md:items-end gap-5 mt-2">
          <div>
            <h2 className="text-3xl font-light">
              Available Medicines
            </h2>

            <p className="text-gray-500 mt-2">
              Search medicines publicly listed as available or low availability
              at this pharmacy.
            </p>
          </div>

          <Link
            to="/find-medicines"
            className="text-emerald-800 font-semibold text-sm"
          >
            Browse all medicines &rsaquo;
          </Link>
        </div>

        {/* Medicine Search */}
        <div className="max-w-4xl mx-auto mt-12 border border-gray-200 rounded-md px-5 py-3 flex items-center gap-4">
          <span className="text-emerald-700" aria-hidden="true">
            &#9906;
          </span>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search medicines at ${pharmacy.pharmacyName}`}
            aria-label="Search pharmacy medicines"
            className="w-full outline-none text-sm text-gray-700"
          />
        </div>

        <div className="max-w-5xl mx-auto mt-16 border-t border-emerald-200">
          <div className="text-center py-12 text-gray-500">
            <p>
              Public medicine availability is not available yet.
            </p>
            <p className="text-xs mt-2">
              Medicine listings will appear here when the public availability
              service is integrated.
            </p>
          </div>
        </div>

        <p className="max-w-5xl mx-auto text-xs text-gray-500 mt-6">
          Medicine availability should be confirmed directly with the pharmacy
          before visiting.
        </p>

      </section>

    </div>
  );
};

export default ViewPharmacy;
