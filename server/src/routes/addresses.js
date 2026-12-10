import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { protect } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { formatSafeUser } from '../utils/userMapper.js'
import {
  INDIAN_MOBILE_REGEX,
  INDIAN_PINCODE_REGEX,
  VALID_ADDRESS_TYPES,
  VALID_PREFERRED_SIZES,
  normalizeIndianPhone,
} from '../utils/validators.js'

const router = Router()

router.use(protect)

/**
 * GET /api/addresses
 * Fetch saved delivery addresses for the logged-in user.
 */
router.get('/', async (req, res, next) => {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    })
    res.json({ addresses })
  } catch (error) {
    next(error)
  }
})

/**
 * POST /api/addresses
 * Save a new delivery address and optionally sync user's phone/preferredSize.
 */
router.post('/', async (req, res, next) => {
  try {
    const {
      fullName,
      phone,
      houseNo,
      street,
      landmark,
      city,
      state,
      pincode,
      addressType = 'HOME',
      isDefault,
      preferredSize,
    } = req.body || {}

    const trimmedName = typeof fullName === 'string' ? fullName.trim() : req.user.fullName
    const normalizedPhone = normalizeIndianPhone(phone ?? req.user.phone)
    const trimmedHouse = typeof houseNo === 'string' ? houseNo.trim() : ''
    const trimmedStreet = typeof street === 'string' ? street.trim() : ''
    const trimmedLandmark = typeof landmark === 'string' ? landmark.trim() || null : null
    const trimmedCity = typeof city === 'string' ? city.trim() : ''
    const trimmedState = typeof state === 'string' ? state.trim() : ''
    const trimmedPincode = typeof pincode === 'string' ? pincode.trim() : ''
    const normalizedType = String(addressType || 'HOME').trim().toUpperCase()
    const normalizedPreferredSize =
      typeof preferredSize === 'string' && preferredSize.trim()
        ? preferredSize.trim().toUpperCase()
        : null

    if (trimmedName.length < 2) {
      throw new AppError('Recipient full name must be at least 2 characters.', 400)
    }

    if (!normalizedPhone || !INDIAN_MOBILE_REGEX.test(normalizedPhone)) {
      throw new AppError(
        'Phone must be a valid 10-digit Indian mobile number starting with 6–9.',
        400
      )
    }

    if (!trimmedHouse) {
      throw new AppError('House / Flat No. is required.', 400)
    }

    if (!trimmedStreet) {
      throw new AppError('Street / Area is required.', 400)
    }

    if (!trimmedCity) {
      throw new AppError('City is required.', 400)
    }

    if (!trimmedState) {
      throw new AppError('State is required.', 400)
    }

    if (!INDIAN_PINCODE_REGEX.test(trimmedPincode)) {
      throw new AppError('PIN code must be a valid 6-digit Indian PIN code.', 400)
    }

    if (!VALID_ADDRESS_TYPES.includes(normalizedType)) {
      throw new AppError('Address type must be HOME or WORK.', 400)
    }

    if (
      normalizedPreferredSize !== null &&
      !VALID_PREFERRED_SIZES.includes(normalizedPreferredSize)
    ) {
      throw new AppError(
        `Preferred size must be one of: ${VALID_PREFERRED_SIZES.join(', ')}.`,
        400
      )
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingCount = await tx.address.count({
        where: { userId: req.user.id },
      })

      const shouldBeDefault = existingCount === 0 || Boolean(isDefault)
      if (shouldBeDefault) {
        await tx.address.updateMany({
          where: { userId: req.user.id, isDefault: true },
          data: { isDefault: false },
        })
      }

      const address = await tx.address.create({
        data: {
          userId: req.user.id,
          fullName: trimmedName,
          phone: normalizedPhone,
          houseNo: trimmedHouse,
          street: trimmedStreet,
          landmark: trimmedLandmark,
          city: trimmedCity,
          state: trimmedState,
          pincode: trimmedPincode,
          addressType: normalizedType,
          isDefault: shouldBeDefault,
        },
      })

      const userUpdateData = {}
      if (!req.user.phone && normalizedPhone) {
        userUpdateData.phone = normalizedPhone
      }
      if (!req.user.fullName && trimmedName) {
        userUpdateData.fullName = trimmedName
      }
      if (normalizedPreferredSize !== null) {
        userUpdateData.preferredSize = normalizedPreferredSize
      }

      const updatedUser = await tx.user.update({
        where: { id: req.user.id },
        data: userUpdateData,
        include: { _count: { select: { addresses: true } } },
      })

      return {
        address,
        user: formatSafeUser(updatedUser, { addressesCount: updatedUser._count.addresses }),
      }
    })

    res.status(201).json(result)
  } catch (error) {
    next(error)
  }
})

export default router
