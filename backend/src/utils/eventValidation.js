const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const parseValidDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

/**
 * Validates event payload fields for creation and updates.
 * Returns an array of human-readable error strings (empty when valid).
 */
export const validateEventPayload = (payload = {}) => {
  const errors = [];

  if (payload.eventDate !== undefined) {
    const eventDate = parseValidDate(payload.eventDate);
    if (!eventDate) {
      errors.push('Event date must be a valid date');
    } else {
      const regStart = parseValidDate(payload.registrationStartDate);
      const regDeadline = parseValidDate(payload.registrationDeadline);

      if (payload.registrationStartDate && !regStart) {
        errors.push('Registration start date must be a valid date');
      }
      if (payload.registrationDeadline && !regDeadline) {
        errors.push('Registration deadline must be a valid date');
      }
      if (regStart && regDeadline && regStart > regDeadline) {
        errors.push('Registration start date cannot be after registration deadline');
      }
      if (regDeadline && regDeadline > eventDate) {
        errors.push('Registration deadline cannot be after the event date');
      }
    }
  }

  if (payload.maxCapacity !== undefined) {
    const cap = Number(payload.maxCapacity);
    if (!Number.isFinite(cap) || cap < 1) {
      errors.push('Maximum capacity must be at least 1');
    }
  }

  if (
    payload.waitlistCapacity !== undefined &&
    payload.waitlistCapacity !== null &&
    payload.waitlistCapacity !== ''
  ) {
    const wCap = Number(payload.waitlistCapacity);
    if (!Number.isFinite(wCap) || wCap < 1) {
      errors.push('Waitlist capacity must be at least 1 when specified');
    }
  }

  if (payload.eventType === 'Team') {
    const minTeam = Number(payload.minTeamSize ?? 1);
    const maxTeam = Number(payload.maxTeamSize ?? 1);
    if (!Number.isFinite(minTeam) || minTeam < 1) {
      errors.push('Minimum team size must be at least 1');
    }
    if (!Number.isFinite(maxTeam) || maxTeam < minTeam) {
      errors.push('Maximum team size must be greater than or equal to minimum team size');
    }
  }

  if (payload.isPaid && payload.registrationFee !== undefined) {
    const fee = Number(payload.registrationFee);
    if (!Number.isFinite(fee) || fee < 0) {
      errors.push('Registration fee must be a non-negative number');
    }
  }

  if (payload.contactInfo?.email && !EMAIL_REGEX.test(String(payload.contactInfo.email).trim())) {
    errors.push('Contact email must be a valid email address');
  }

  if (payload.posterUrl !== undefined && String(payload.posterUrl).trim() !== '') {
    try {
      const parsed = new URL(String(payload.posterUrl).trim());
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        errors.push('Poster URL must use http or https protocol');
      }
    } catch {
      errors.push('Poster URL must be a valid URL');
    }
  }

  return errors;
};
