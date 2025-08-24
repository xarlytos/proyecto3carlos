import type { Lead, Property, MatchResult, ValuationInput, ValuationResult } from '../features/core/types';

export interface AiDriver {
  matchLeadToProperties(lead: Lead, properties: Property[]): Promise<MatchResult[]>;
  estimatePrice(input: ValuationInput): Promise<ValuationResult>;
  writeAd(property: Property, style: 'friendly' | 'luxury' | 'investor'): Promise<string>;
  writeEmail(context: {
    to: string;
    subject: string;
    goal: string;
    bullets: string[];
  }): Promise<string>;
  writeReelScript(property: Property, seconds: number): Promise<string>;
}

export class MockAiDriver implements AiDriver {
  async matchLeadToProperties(lead: Lead, properties: Property[]): Promise<MatchResult[]> {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    return properties.map(property => {
      let score = 50; // Base score
      const reasons: string[] = [];

      // Budget matching
      if (lead.budget && property.price <= lead.budget) {
        score += 20;
        reasons.push(`Price ${property.price}€ fits budget ${lead.budget}€`);
      } else if (lead.budget && property.price > lead.budget) {
        score -= 15;
        reasons.push(`Price ${property.price}€ exceeds budget ${lead.budget}€`);
      }

      // Location matching
      if (lead.preferences?.city && property.address.city === lead.preferences.city) {
        score += 15;
        reasons.push(`Located in preferred city: ${property.address.city}`);
      }

      // Type matching
      if (lead.preferences?.type?.includes(property.type)) {
        score += 10;
        reasons.push(`Property type ${property.type} matches preferences`);
      }

      // Room requirements
      if (lead.preferences?.minRooms && property.features.rooms >= lead.preferences.minRooms) {
        score += 10;
        reasons.push(`Has ${property.features.rooms} rooms (min: ${lead.preferences.minRooms})`);
      }

      // Area requirements
      if (lead.preferences?.minArea && property.features.area >= lead.preferences.minArea) {
        score += 10;
        reasons.push(`Has ${property.features.area}m² (min: ${lead.preferences.minArea}m²)`);
      }

      // Must-have features
      if (lead.preferences?.mustHave) {
        for (const feature of lead.preferences.mustHave) {
          if (feature === 'elevator' && property.features.hasElevator) {
            score += 8;
            reasons.push('Has elevator as required');
          }
          if (feature === 'balcony' && property.features.hasBalcony) {
            score += 5;
            reasons.push('Has balcony as preferred');
          }
          if (feature === 'parking' && property.features.parking) {
            score += 8;
            reasons.push('Has parking as required');
          }
        }
      }

      // Status penalty
      if (property.status !== 'active') {
        score -= 20;
        reasons.push(`Property is ${property.status}`);
      }

      return {
        leadId: lead.id,
        propertyId: property.id,
        score: Math.max(0, Math.min(100, score)),
        reasons,
      };
    }).sort((a, b) => b.score - a.score);
  }

  async estimatePrice(input: ValuationInput): Promise<ValuationResult> {
    await new Promise(resolve => setTimeout(resolve, 1200));

    // Mock comparable properties
    const basePrice = input.priceHint || 200000;
    const pricePerSqm = basePrice / input.features.area;
    
    const comps = [
      {
        ref: 'REF-001',
        distanceKm: 0.3,
        price: Math.round(basePrice * 0.95),
        area: input.features.area + 10,
        rooms: input.features.rooms,
      },
      {
        ref: 'REF-002',
        distanceKm: 0.7,
        price: Math.round(basePrice * 1.1),
        area: input.features.area - 5,
        rooms: input.features.rooms + 1,
      },
      {
        ref: 'REF-003',
        distanceKm: 1.2,
        price: Math.round(basePrice * 0.88),
        area: input.features.area - 15,
        rooms: input.features.rooms,
      },
    ];

    const avgPrice = comps.reduce((sum, comp) => sum + comp.price, 0) / comps.length;
    
    let adjustedPrice = avgPrice;
    const rationale = ['Based on 3 comparable properties in the area'];

    // Adjustments
    if (input.features.hasElevator) {
      adjustedPrice *= 1.05;
      rationale.push('+ 5% for elevator');
    }
    if (input.features.hasBalcony) {
      adjustedPrice *= 1.03;
      rationale.push('+ 3% for balcony');
    }
    if (input.features.parking) {
      adjustedPrice *= 1.08;
      rationale.push('+ 8% for parking');
    }
    if (input.features.energyLabel && ['A', 'B'].includes(input.features.energyLabel)) {
      adjustedPrice *= 1.04;
      rationale.push('+ 4% for energy efficiency');
    }

    const suggestedPrice = Math.round(adjustedPrice);
    const range: [number, number] = [
      Math.round(suggestedPrice * 0.9),
      Math.round(suggestedPrice * 1.1),
    ];

    return {
      suggestedPrice,
      range,
      comps,
      rationale,
    };
  }

  async writeAd(property: Property, style: 'friendly' | 'luxury' | 'investor'): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 600));

    const templates = {
      friendly: `🏠 Discover your new home in ${property.address.city}!

This charming ${property.type} offers ${property.features.rooms} rooms and ${property.features.baths} bathrooms across ${property.features.area}m².

✨ What makes this place special:
${property.features.hasElevator ? '• Elevator access for your convenience' : ''}
${property.features.hasBalcony ? '• Private balcony to enjoy the outdoors' : ''}
${property.features.parking ? '• Secure parking included' : ''}

Located in the heart of ${property.address.city}, you'll be close to all amenities while enjoying a peaceful living environment.

💰 Price: ${property.price.toLocaleString()}€
📞 Contact us today to schedule a visit!`,

      luxury: `EXCLUSIVE OPPORTUNITY - ${property.address.city.toUpperCase()}

Presenting an exceptional ${property.type} of unparalleled quality, featuring ${property.features.rooms} elegantly appointed rooms and ${property.features.baths} sophisticated bathrooms within ${property.features.area}m² of refined living space.

DISTINGUISHED FEATURES:
${property.features.hasElevator ? '• Premium elevator service' : ''}
${property.features.hasBalcony ? '• Private terrace with panoramic views' : ''}
${property.features.parking ? '• Exclusive parking facility' : ''}
${property.features.energyLabel ? `• Energy certification: ${property.features.energyLabel}` : ''}

This distinguished residence represents the pinnacle of urban sophistication in one of ${property.address.city}'s most coveted locations.

Investment: ${property.price.toLocaleString()}€
For private viewings, contact our luxury specialists.`,

      investor: `INVESTMENT OPPORTUNITY - ${property.address.city}

Strong rental potential in established location.

PROPERTY SPECS:
• Type: ${property.type}
• Surface: ${property.features.area}m²
• Rooms: ${property.features.rooms} / Baths: ${property.features.baths}
${property.features.floor ? `• Floor: ${property.features.floor}` : ''}

INVESTMENT HIGHLIGHTS:
• Prime location with high rental demand
• Well-maintained building with low maintenance costs
${property.features.parking ? '• Parking space increases rental value' : ''}
• Estimated rental yield: 4.5-5.2% annually

Asking: ${property.price.toLocaleString()}€
ROI projections available upon request.`,
    };

    return templates[style];
  }

  async writeEmail(context: {
    to: string;
    subject: string;
    goal: string;
    bullets: string[];
  }): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 500));

    return `Subject: ${context.subject}

Dear ${context.to},

I hope this message finds you well. I'm reaching out regarding ${context.goal.toLowerCase()}.

${context.bullets.map(bullet => `• ${bullet}`).join('\n')}

I believe this could be a perfect match for your needs. Would you be available for a brief call this week to discuss the details?

Looking forward to your response.

Best regards,
Your Real Estate Agent
InmoFlow Team

P.S. Feel free to call me directly at +34 XXX XXX XXX if you have any immediate questions.`;
  }

  async writeReelScript(property: Property, seconds: number): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 400));

    if (seconds <= 15) {
      return `🎬 15-SECOND REEL SCRIPT

HOOK (0-3s): "This ${property.type} in ${property.address.city} just hit the market!"
REVEAL (3-8s): Quick pan showing ${property.features.rooms} rooms, ${property.features.area}m²
FEATURE (8-12s): Highlight best feature (${property.features.hasBalcony ? 'balcony view' : 'spacious interior'})
CTA (12-15s): "DM for details! ${property.price.toLocaleString()}€"

💡 Visual tips: Use trending audio, quick cuts, natural lighting`;
    }

    return `🎬 30-SECOND REEL SCRIPT

HOOK (0-3s): "POV: You find the perfect home in ${property.address.city}"
ENTRY (3-8s): Smooth entrance, show key metrics on screen
TOUR (8-20s): Room-by-room walkthrough highlighting:
  • ${property.features.rooms} spacious rooms
  • ${property.features.baths} modern bathrooms
  • ${property.features.area}m² of living space
${property.features.hasBalcony ? '  • Private balcony' : ''}
PRICE REVEAL (20-25s): "${property.price.toLocaleString()}€ - Worth every penny"
CTA (25-30s): "Save this post and DM me!"

💡 Visual tips: Use smooth transitions, show lifestyle moments, add property details as text overlays`;
  }
}

// Default driver
export const aiDriver = new MockAiDriver();