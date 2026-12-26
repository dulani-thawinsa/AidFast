
import { Router, RequestHandler } from 'express';
import mongoose from 'mongoose';
import type { PublicPharmacyDTO } from '../dto/community.dto';

const router = Router();

// GET /api/v1/public/pharmacies?area=Kandana
const getPublicPharmacies: RequestHandler = async (req, res) => {
    try {
        const area = typeof req.query.area === 'string'
            ? req.query.area.trim()
            : '';

        const filter: Record<string, unknown> = {
            status: 'ACTIVE',
            isPubliclyVisible: true,
            publicApprovedAt: { $ne: null }
        };

        if (area) {
            const escapedArea = area.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const areaRegex = new RegExp(escapedArea, 'i');

            filter.$or = [
                { city: areaRegex },
                { district: areaRegex },
                { address: areaRegex }
            ];
        }

        const records = await mongoose.connection
            .collection('pharmacies')
            .find(filter)
            .project({
                name: 1,
                pharmacyName: 1,
                address: 1,
                city: 1,
                district: 1,
                openingHours: 1
            })
            .sort({ name: 1 })
            .toArray();

        const pharmacies: PublicPharmacyDTO[] = records.map((pharmacy) => ({
            id: pharmacy._id.toString(),
            pharmacyName: pharmacy.pharmacyName || pharmacy.name || '',
            address: pharmacy.address || '',
            city: pharmacy.city || '',
            district: pharmacy.district || '',
            openingHours: Array.isArray(pharmacy.openingHours)
                ? pharmacy.openingHours
                : undefined
        }));

        res.status(200).json({
            success: true,
            message: 'Public pharmacies retrieved successfully',
            area,
            data: pharmacies
        });
    } catch (error) {
        console.error('Public pharmacy directory error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve public pharmacies'
        });
    }
};

// GET /api/v1/public/pharmacies/:id
const getPublicPharmacyById: RequestHandler = async (req, res) => {
    try {
        const pharmacyId = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(pharmacyId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid pharmacy ID'
            });
            return;
        }

        const pharmacy = await mongoose.connection
            .collection('pharmacies')
            .findOne(
                {
                    _id: new mongoose.Types.ObjectId(pharmacyId),
                    status: 'ACTIVE',
                    isPubliclyVisible: true,
                    publicApprovedAt: { $ne: null }
                },
                {
                    projection: {
                        name: 1,
                        pharmacyName: 1,
                        address: 1,
                        city: 1,
                        district: 1,
                        openingHours: 1,
                        description: 1
                    }
                }
            );

        if (!pharmacy) {
            res.status(404).json({
                success: false,
                message: 'Public pharmacy not found'
            });
            return;
        }

        const data: PublicPharmacyDTO = {
            id: pharmacy._id.toString(),
            pharmacyName: pharmacy.pharmacyName || pharmacy.name || '',
            address: pharmacy.address || '',
            city: pharmacy.city || '',
            district: pharmacy.district || '',
            openingHours: Array.isArray(pharmacy.openingHours)
                ? pharmacy.openingHours
                : undefined
        };

        res.status(200).json({
            success: true,
            message: 'Public pharmacy details retrieved successfully',
            data: {
                ...data,
                description: pharmacy.description || ''
            }
        });
    } catch (error) {
        console.error('Public pharmacy details error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve public pharmacy details'
        });
    }
};

router.get('/', getPublicPharmacies);
router.get('/:id', getPublicPharmacyById);

export default router;
