import {
  EntrepreneurProfile,
  Scheme,
  EligibilityResult,
  EligibilityStatus,
  MatchFactorScore,
  MissingRequirementItem,
  FundingSupportAvailable,
  DocumentChecklist,
  ReadinessScoreResult,
  SchemeCombinationOptimization,
  SchemeCombinationOption
} from '../types';
import { optimizeSupportCombinations } from './combinationOptimizerService';
import { computeApplicationReadiness } from './readinessScoreService';

export function isSpecialCategoryBeneficiary(profile: EntrepreneurProfile): boolean {
  return (
    profile.gender === 'female' ||
    profile.socialCategory === 'SC' ||
    profile.socialCategory === 'ST' ||
    profile.socialCategory === 'OBC' ||
    profile.socialCategory === 'Minority' ||
    profile.socialCategory === 'Differently-Abled (PwD)' ||
    profile.socialCategory === 'Ex-Serviceman' ||
    profile.socialCategory === 'Artisan/Traditional Craftsman' ||
    profile.socialCategory === 'Transgender' ||
    profile.isAspirationalDistrict
  );
}

export function evaluateSchemeEligibility(scheme: Scheme, profile: EntrepreneurProfile): EligibilityResult {
  const isSpecial = isSpecialCategoryBeneficiary(profile);
  const passedCriteria: { criterion: string; valueFound: string }[] = [];
  const failedCriteria: EligibilityResult['failedCriteria'] = [];
  const factorBreakdown: MatchFactorScore[] = [];
  const whyItMatches: string[] = [];
  const missingRequirements: MissingRequirementItem[] = [];

  let totalScoreWeight = 0;
  let earnedScoreWeight = 0;
  let hasCriticalIneligibility = false;

  const projectCost = profile.estimatedProjectCost || profile.requestedLoanAmount || 0;

  // -------------------------------------------------------------
  // FACTOR 1: Age Match (Weight: 10)
  // -------------------------------------------------------------
  const minAge = scheme.minAge || scheme.rules.minAge || 18;
  const maxAge = scheme.maxAge || scheme.rules.maxAge || 70;
  let ageScore = 0;
  let ageStatus: 'pass' | 'partial' | 'fail' = 'pass';
  let ageDetails = '';

  if (profile.age >= minAge && profile.age <= maxAge) {
    ageScore = 10;
    ageStatus = 'pass';
    ageDetails = `Age ${profile.age} is within eligible bracket (${minAge}–${maxAge} yrs).`;
    whyItMatches.push(`Age eligibility verified: At ${profile.age} years, you comfortably meet the scheme's ${minAge}–${maxAge} age window.`);
    passedCriteria.push({
      criterion: 'Age Requirement',
      valueFound: `${profile.age} years (Eligible: ${minAge}–${maxAge} yrs)`
    });
  } else if (profile.age < minAge) {
    ageScore = 0;
    ageStatus = 'fail';
    hasCriticalIneligibility = true;
    ageDetails = `Age ${profile.age} is below minimum requirement of ${minAge} years.`;
    failedCriteria.push({
      criterion: 'Age Below Minimum Limit',
      reason: `You are ${profile.age} years old, but ${scheme.code} mandates a minimum age of ${minAge} years.`,
      currentValue: `${profile.age} years`,
      requiredValue: `>= ${minAge} years`,
      gapType: 'Time-Based Gap',
      howToFix: `Wait until reaching ${minAge} years or apply under family co-applicant/guardian partnership.`,
      actionSteps: [
        `Option A: Wait ${minAge - profile.age} year(s) until attaining official age of ${minAge}.`,
        'Option B: Add an adult family member or guardian (51%+ equity share) as the lead applicant/partner.',
        'Option C: Utilize youth entrepreneurship skilling and EDP incubation programs under Skill India.'
      ],
      fixTimeline: `${minAge - profile.age} year(s)`,
      fixCost: 'Free',
      alternativeSchemes: [
        {
          schemeCode: 'MUDRA',
          schemeName: 'Pradhan Mantri MUDRA Yojana (Shishu)',
          matchScore: 85,
          reason: 'Can be availed under legal guardian for micro-ventures up to ₹50,000.',
          advantage: 'No strict age barrier under guardian sponsorship'
        },
        {
          schemeCode: 'STARTUP_INDIA',
          schemeName: 'Startup India Seed Fund',
          matchScore: 78,
          reason: 'Student and young innovator incubator grants available.',
          advantage: 'Incubator support without minimum age barrier'
        }
      ]
    });
    missingRequirements.push({
      requirement: `Minimum Age (${minAge} Years)`,
      currentStatus: `${profile.age} Years`,
      remedyAction: `Apply in partnership with an eligible family elder (51%+ equity) or wait until reaching ${minAge}.`,
      estimatedTimeline: `${minAge - profile.age} year(s)`,
      estimatedCost: 'Free'
    });
  } else {
    ageScore = 0;
    ageStatus = 'fail';
    hasCriticalIneligibility = true;
    ageDetails = `Age ${profile.age} exceeds scheme maximum cap of ${maxAge} years.`;
    failedCriteria.push({
      criterion: 'Age Exceeds Maximum Limit',
      reason: `You are ${profile.age} years old, which exceeds the scheme cap of ${maxAge} years.`,
      currentValue: `${profile.age} years`,
      requiredValue: `<= ${maxAge} years`,
      gapType: 'Scheme Mismatch',
      howToFix: 'Consider general commercial MSME schemes or CGTMSE without upper age barriers.',
      actionSteps: [
        'Apply for collateral-free MSME term loans under CGTMSE guarantee without upper age restrictions.',
        'Form a Partnership / Pvt Ltd firm with a younger co-founder or family successor.',
        'Explore MUDRA Tarun loans through your existing commercial bank branch.'
      ],
      fixTimeline: 'Immediate',
      fixCost: 'Free',
      alternativeSchemes: [
        {
          schemeCode: 'CGTMSE',
          schemeName: 'Credit Guarantee Fund Trust for MSEs',
          matchScore: 92,
          reason: 'No upper age cap; covers collateral-free credit up to ₹5 Crore.',
          advantage: 'High credit ceiling without upper age limitation'
        },
        {
          schemeCode: 'MUDRA',
          schemeName: 'PMMY (Tarun / Kishore)',
          matchScore: 88,
          reason: 'Open to senior entrepreneurs and established units.',
          advantage: 'Accessible across all public sector banks'
        }
      ]
    });
    missingRequirements.push({
      requirement: `Age Limit Ceiling (${maxAge} Years)`,
      currentStatus: `${profile.age} Years`,
      remedyAction: 'Opt for non-age-restricted credit guarantee schemes like CGTMSE or MUDRA.',
      estimatedTimeline: 'Immediate',
      estimatedCost: 'Free'
    });
  }
  totalScoreWeight += 10;
  earnedScoreWeight += ageScore;
  factorBreakdown.push({
    factorName: 'Age Match',
    status: ageStatus,
    score: ageScore,
    maxScore: 10,
    details: ageDetails
  });

  // -------------------------------------------------------------
  // FACTOR 2: Location Match (Weight: 15)
  // -------------------------------------------------------------
  let locationScore = 0;
  let locationStatus: 'pass' | 'partial' | 'fail' = 'pass';
  let locationDetails = '';
  const schemeState = scheme.state || 'All India';
  const applicableStates = scheme.rules.applicableStates || (schemeState !== 'All India' ? [schemeState] : []);

  if (scheme.governmentLevel === 'Central' || schemeState === 'All India' || applicableStates.length === 0) {
    locationScore = 15;
    locationStatus = 'pass';
    locationDetails = `All-India Central mandate applicable in ${profile.state || 'all states'}.`;
    whyItMatches.push(`Pan-India accessibility: As a Central Government initiative, this scheme is fully active across ${profile.state || 'your district'}.`);
    passedCriteria.push({
      criterion: 'Location / State Jurisdiction',
      valueFound: `Eligible in ${profile.state} (Central / Pan-India coverage)`
    });
  } else {
    const isStateMatch = applicableStates.some(
      st => st.toLowerCase().trim() === (profile.state || '').toLowerCase().trim()
    );
    if (isStateMatch) {
      locationScore = 15;
      locationStatus = 'pass';
      locationDetails = `State jurisdiction verified: Applicant is resident in ${profile.state}.`;
      whyItMatches.push(`State-specific alignment: Scheme is dedicated to ${profile.state} residents.`);
      passedCriteria.push({
        criterion: 'State Jurisdiction Match',
        valueFound: `Matches ${profile.state} State domicile mandate`
      });
    } else {
      locationScore = 0;
      locationStatus = 'fail';
      hasCriticalIneligibility = true;
      locationDetails = `State mismatch: Scheme is exclusive to ${applicableStates.join(', ')}. Profile is in ${profile.state}.`;
      failedCriteria.push({
        criterion: 'State / Territory Jurisdiction Mismatch',
        reason: `${scheme.name} is exclusive to residents of ${applicableStates.join(', ')}. Your registered state is ${profile.state}.`,
        currentValue: profile.state,
        requiredValue: applicableStates.join(', '),
        gapType: 'Scheme Mismatch',
        howToFix: `Apply if you establish an enterprise branch or factory in ${applicableStates[0]}, or explore Central schemes like PMEGP / MUDRA.`,
        actionSteps: [
          `Register a branch or manufacturing unit inside ${applicableStates[0]} if feasible.`,
          'Alternatively, switch to Central Government pan-India credit and subsidy schemes.',
          'Check state-level schemes specific to your state via State MSME Directorate.'
        ],
        fixTimeline: 'Immediate',
        fixCost: 'Free',
        alternativeSchemes: [
          {
            schemeCode: 'PMEGP',
            schemeName: 'Prime Minister’s Employment Generation Programme',
            matchScore: 95,
            reason: `Central scheme applicable across all districts in ${profile.state}.`,
            advantage: 'Up to 35% capital subsidy nationwide'
          },
          {
            schemeCode: 'MUDRA',
            schemeName: 'Pradhan Mantri MUDRA Yojana',
            matchScore: 90,
            reason: `Available across all commercial and regional rural banks in ${profile.state}.`,
            advantage: 'Zero collateral up to ₹10 Lakhs'
          }
        ]
      });
      missingRequirements.push({
        requirement: `State Domicile in ${applicableStates.join(', ')}`,
        currentStatus: `Registered in ${profile.state}`,
        remedyAction: `Register an industrial unit or branch office within ${applicableStates.join(', ')} to qualify.`,
        estimatedTimeline: '10 to 20 days',
        estimatedCost: 'Free to nominal registration'
      });
    }
  }
  totalScoreWeight += 15;
  earnedScoreWeight += locationScore;
  factorBreakdown.push({
    factorName: 'Location Match',
    status: locationStatus,
    score: locationScore,
    maxScore: 15,
    details: locationDetails
  });

  // -------------------------------------------------------------
  // FACTOR 3: Category / Beneficiary Match (Weight: 15)
  // -------------------------------------------------------------
  let categoryScore = 0;
  let categoryStatus: 'pass' | 'partial' | 'fail' = 'pass';
  let categoryDetails = '';
  const reqCats = scheme.rules.requiredCategories || [];

  if (reqCats.length === 0) {
    categoryScore = 15;
    categoryStatus = 'pass';
    categoryDetails = 'Open to all demographic and social categories.';
    if (isSpecial) {
      whyItMatches.push(`Special beneficiary concession: Your profile (${profile.socialCategory}${profile.gender === 'female' ? ', Women' : ''}) qualifies for enhanced subsidy rates.`);
    } else {
      whyItMatches.push('Broad demographic eligibility: Open to General and special category entrepreneurs.');
    }
    passedCriteria.push({
      criterion: 'Target Beneficiary Category',
      valueFound: `Eligible for ${profile.socialCategory} category`
    });
  } else {
    const matchesCategory = reqCats.some(cat => {
      if (cat === 'Women' || cat.toLowerCase().includes('women')) return profile.gender === 'female';
      if (cat.toLowerCase().includes('artisan')) return profile.socialCategory === 'Artisan/Traditional Craftsman';
      return profile.socialCategory === cat;
    });

    if (matchesCategory) {
      categoryScore = 15;
      categoryStatus = 'pass';
      categoryDetails = `Matches target demographic: ${profile.gender === 'female' ? 'Women Entrepreneur' : profile.socialCategory}.`;
      whyItMatches.push(`Target beneficiary fit: Perfectly aligned with ${profile.gender === 'female' ? 'Women Entrepreneur' : profile.socialCategory} reservation.`);
      passedCriteria.push({
        criterion: 'Target Beneficiary Category',
        valueFound: `Matches ${profile.gender === 'female' ? 'Women Entrepreneur' : profile.socialCategory}`
      });
    } else {
      categoryScore = 0;
      categoryStatus = 'fail';
      hasCriticalIneligibility = true;
      categoryDetails = `Reserved for: ${reqCats.join(', ')}. Profile is ${profile.socialCategory} (${profile.gender}).`;
      failedCriteria.push({
        criterion: 'Target Beneficiary Reservation',
        reason: `${scheme.code} is strictly reserved for: ${reqCats.join(', ')}. Your registered category is '${profile.socialCategory}' (${profile.gender}).`,
        currentValue: `${profile.socialCategory}, ${profile.gender}`,
        requiredValue: reqCats.join(' OR '),
        gapType: 'Scheme Mismatch',
        howToFix: 'For partnership or private limited firms, ensuring 51%+ equity is held by an eligible category partner satisfies the rule.',
        actionSteps: [
          'Form an enterprise partnership where an eligible SC/ST/Woman entrepreneur holds 51%+ controlling stake.',
          'Or apply under inclusive universal schemes like PMEGP (General category gets 15-25% subsidy) or MUDRA.',
          'Register under Stand-Up India if you bring in a Woman / SC / ST co-founder.'
        ],
        fixTimeline: '10 to 15 days',
        fixCost: '₹1,000 - ₹3,000 (ROC / Partnership deed)',
        alternativeSchemes: [
          {
            schemeCode: 'PMEGP',
            schemeName: 'Prime Minister’s Employment Generation Programme',
            matchScore: 94,
            reason: 'Open to General Category applicants with 15% (Urban) to 25% (Rural) direct subsidy.',
            advantage: 'Universal eligibility for all categories'
          },
          {
            schemeCode: 'CGTMSE',
            schemeName: 'Credit Guarantee Scheme for Micro & Small Enterprises',
            matchScore: 90,
            reason: 'No caste or gender restrictions; collateral-free bank loans up to ₹5 Crore.',
            advantage: 'Open to all entrepreneurs'
          }
        ]
      });
      missingRequirements.push({
        requirement: `Category Reservation (${reqCats.join(', ')})`,
        currentStatus: `${profile.socialCategory} (${profile.gender})`,
        remedyAction: 'Include an eligible family member / co-founder with at least 51% stake in the enterprise.',
        estimatedTimeline: '7 - 14 days',
        estimatedCost: '₹1,000 - ₹2,500'
      });
    }
  }
  totalScoreWeight += 15;
  earnedScoreWeight += categoryScore;
  factorBreakdown.push({
    factorName: 'Category/Beneficiary Match',
    status: categoryStatus,
    score: categoryScore,
    maxScore: 15,
    details: categoryDetails
  });

  // -------------------------------------------------------------
  // FACTOR 4: Business Sector Match (Weight: 15)
  // -------------------------------------------------------------
  let sectorScore = 0;
  let sectorStatus: 'pass' | 'partial' | 'fail' = 'pass';
  let sectorDetails = '';
  const allowedSectors = scheme.supportedSectors || scheme.rules.allowedSectors || [];

  if (allowedSectors.length === 0 || allowedSectors.includes(profile.sector)) {
    sectorScore = 15;
    sectorStatus = 'pass';
    sectorDetails = `Sector '${profile.sector}' is fully supported under scheme guidelines.`;
    whyItMatches.push(`Sector alignment: Your industry focus '${profile.sector}' is a prioritized sector under this scheme.`);
    passedCriteria.push({
      criterion: 'Business Sector Alignment',
      valueFound: `${profile.sector} is an approved priority sector`
    });
  } else {
    sectorScore = 0;
    sectorStatus = 'fail';
    hasCriticalIneligibility = true;
    sectorDetails = `Sector '${profile.sector}' not covered. Supported: ${allowedSectors.join(', ')}.`;
    failedCriteria.push({
      criterion: 'Ineligible Business Sector',
      reason: `Your business sector '${profile.sector}' is not covered under ${scheme.code}. Supported sectors include: ${allowedSectors.join(', ')}.`,
      currentValue: profile.sector,
      requiredValue: allowedSectors.join(' OR '),
      gapType: 'Scheme Mismatch',
      howToFix: `Consider incorporating eligible activities (e.g. ${allowedSectors[0]}) in your project proposal or choose generic loan schemes like MUDRA.`,
      actionSteps: [
        `Diversify project proposal to incorporate eligible activities such as value-added processing or ${allowedSectors[0] || 'service'}.`,
        'Apply for sector-agnostic credit schemes like MUDRA or CGTMSE that support all legal commercial activities.',
        'Explore dedicated schemes for your specific sector (e.g. PMFME for Food Processing, Vishwakarma for Handicrafts).'
      ],
      fixTimeline: '3 to 7 days',
      fixCost: 'Free',
      alternativeSchemes: [
        {
          schemeCode: 'MUDRA',
          schemeName: 'Pradhan Mantri MUDRA Yojana',
          matchScore: 92,
          reason: `Covers ${profile.sector}, retail trade, small transport, and all non-farm micro-enterprises.`,
          advantage: 'Universal sector coverage up to ₹10 Lakhs'
        },
        {
          schemeCode: 'CGTMSE',
          schemeName: 'Credit Guarantee Trust for MSEs',
          matchScore: 89,
          reason: 'Covers retail trade, wholesale, services, and manufacturing without restriction.',
          advantage: 'Supports almost all commercial sectors'
        }
      ]
    });
    missingRequirements.push({
      requirement: `Approved Sector (${allowedSectors.slice(0, 3).join(', ')})`,
      currentStatus: profile.sector,
      remedyAction: `Align your project activities to include eligible agro/service/manufacturing operations.`,
      estimatedTimeline: '3 - 5 days',
      estimatedCost: 'Free'
    });
  }
  totalScoreWeight += 15;
  earnedScoreWeight += sectorScore;
  factorBreakdown.push({
    factorName: 'Business Sector Match',
    status: sectorStatus,
    score: sectorScore,
    maxScore: 15,
    details: sectorDetails
  });

  // -------------------------------------------------------------
  // FACTOR 5: Business Stage Match (Weight: 10)
  // -------------------------------------------------------------
  let stageScore = 0;
  let stageStatus: 'pass' | 'partial' | 'fail' = 'pass';
  let stageDetails = '';
  const allowedStages = scheme.businessStage || scheme.rules.allowedStages || [];

  if (allowedStages.length === 0 || allowedStages.includes(profile.stage)) {
    stageScore = 10;
    stageStatus = 'pass';
    stageDetails = `Stage '${profile.stage.replace('_', ' ')}' meets entry criteria.`;
    whyItMatches.push(`Enterprise lifecycle readiness: Specifically designed to support businesses at the '${profile.stage.replace('_', ' ')}' milestone.`);
    passedCriteria.push({
      criterion: 'Enterprise Stage',
      valueFound: `Stage '${profile.stage.replace('_', ' ')}' is supported`
    });
  } else {
    stageScore = 3;
    stageStatus = 'partial';
    stageDetails = `Scheme targets ${allowedStages.map(s => s.replace('_', ' ')).join('/')}. Current: ${profile.stage.replace('_', ' ')}.`;
    failedCriteria.push({
      criterion: 'Enterprise Stage Suitability',
      reason: `${scheme.code} is tailored for ${allowedStages.map(s => s.replace('_', ' ')).join('/')} enterprises. Your current stage is '${profile.stage.replace('_', ' ')}'.`,
      currentValue: profile.stage.replace('_', ' '),
      requiredValue: allowedStages.map(s => s.replace('_', ' ')).join(', '),
      gapType: 'Scheme Mismatch',
      howToFix: 'If establishing a new Greenfield unit or distinct diversification line, register it under a separate project code.',
      actionSteps: [
        'Structure the project proposal as an independent new Greenfield unit or new product line.',
        'If scaling an existing unit, apply for 2nd PMEGP Upgradation Loan or CGTMSE Expansion facility.',
        'Use MUDRA Tarun for working capital and plant machinery expansion of existing enterprises.'
      ],
      fixTimeline: '5 to 7 days',
      fixCost: 'Free',
      alternativeSchemes: [
        {
          schemeCode: 'CGTMSE',
          schemeName: 'CGTMSE MSME Expansion Loan',
          matchScore: 94,
          reason: 'Specialized in financing brownfield expansion, technology upgrading, and working capital for existing units.',
          advantage: 'High limits up to ₹5 Crore for existing enterprises'
        },
        {
          schemeCode: 'MUDRA',
          schemeName: 'PMMY Tarun Scheme',
          matchScore: 89,
          reason: 'Offers up to ₹10 Lakhs working capital and machinery term loans for existing businesses.',
          advantage: 'Fast sanction with existing bank turnover'
        }
      ]
    });
    missingRequirements.push({
      requirement: `Enterprise Stage (${allowedStages.map(s => s.replace('_', ' ')).join(', ')})`,
      currentStatus: profile.stage.replace('_', ' '),
      remedyAction: 'Structure project as an independent new greenfield or expansion proposal.',
      estimatedTimeline: '5 - 7 days',
      estimatedCost: 'Free'
    });
  }
  totalScoreWeight += 10;
  earnedScoreWeight += stageScore;
  factorBreakdown.push({
    factorName: 'Business Stage Match',
    status: stageStatus,
    score: stageScore,
    maxScore: 10,
    details: stageDetails
  });

  // -------------------------------------------------------------
  // FACTOR 6: Funding Requirement Match (Weight: 15)
  // -------------------------------------------------------------
  let fundingScore = 0;
  let fundingStatus: 'pass' | 'partial' | 'fail' = 'pass';
  let fundingDetails = '';
  const minCost = scheme.minProjectCost || scheme.minLoanAmount || 10000;
  const maxCost = scheme.maxFunding || scheme.maxProjectCost || 50000000;

  if (projectCost >= minCost && projectCost <= maxCost) {
    fundingScore = 15;
    fundingStatus = 'pass';
    fundingDetails = `Project cost ₹${(projectCost / 100000).toFixed(2)}L falls within scheme range (₹${(minCost / 100000).toFixed(2)}L – ₹${(maxCost / 100000).toFixed(2)}L).`;
    whyItMatches.push(`Funding scale: Your required budget of ₹${(projectCost / 100000).toFixed(2)} Lakhs fits seamlessly within the scheme ceiling of ₹${(maxCost / 100000).toFixed(2)} Lakhs.`);
    passedCriteria.push({
      criterion: 'Project Funding Fit',
      valueFound: `₹${(projectCost / 100000).toFixed(2)} Lakhs (Scheme limit: Up to ₹${(maxCost / 100000).toFixed(2)} Lakhs)`
    });
  } else if (projectCost > maxCost) {
    fundingScore = 6;
    fundingStatus = 'partial';
    fundingDetails = `Cost ₹${(projectCost / 100000).toFixed(2)}L exceeds scheme maximum of ₹${(maxCost / 100000).toFixed(2)}L.`;
    failedCriteria.push({
      criterion: 'Project Cost Exceeds Scheme Ceiling',
      reason: `Your estimated project cost of ₹${(projectCost / 100000).toFixed(2)} Lakhs exceeds the maximum ceiling of ₹${(maxCost / 100000).toFixed(2)} Lakhs.`,
      currentValue: `₹${(projectCost || 0).toLocaleString('en-IN')}`,
      requiredValue: `Up to ₹${(maxCost || 0).toLocaleString('en-IN')}`,
      gapType: 'Scheme Mismatch',
      howToFix: `Phase your project into Step 1 (up to ₹${(maxCost / 100000).toFixed(0)}L) or stack with CGTMSE for the remaining loan.`,
      actionSteps: [
        `Step 1: Divide project DPR into Phase 1 (under ₹${(maxCost / 100000).toFixed(0)} Lakhs) and Phase 2.`,
        'Step 2: Apply under Stand-Up India (up to ₹1 Crore) or CGTMSE (up to ₹5 Crore) to cover the full ticket size.',
        'Step 3: Combine this subsidy scheme with top-up commercial bank term loan.'
      ],
      fixTimeline: '3 to 5 days to revise DPR',
      fixCost: 'Free',
      alternativeSchemes: [
        {
          schemeCode: 'CGTMSE',
          schemeName: 'Credit Guarantee Scheme for Micro & Small Enterprises',
          matchScore: 95,
          reason: `Provides collateral-free loan coverage up to ₹5 Crore (₹500 Lakhs), accommodating your ₹${(projectCost / 100000).toFixed(2)} Lakh budget.`,
          advantage: 'High borrowing ceiling up to ₹5 Crore'
        },
        {
          schemeCode: 'STANDUP_INDIA',
          schemeName: 'Stand-Up India Scheme',
          matchScore: 88,
          reason: 'Provides bank loans between ₹10 Lakh and ₹1 Crore for SC, ST, and Women entrepreneurs.',
          advantage: 'Up to ₹1 Crore for manufacturing/service'
        }
      ]
    });
    missingRequirements.push({
      requirement: `Project Cost within ₹${(maxCost / 100000).toFixed(0)} Lakhs Cap`,
      currentStatus: `₹${(projectCost / 100000).toFixed(2)} Lakhs`,
      remedyAction: `Divide project into Phase 1 (under ₹${(maxCost / 100000).toFixed(0)}L) or apply under high-cap schemes like CGTMSE.`,
      estimatedTimeline: '2 - 3 days',
      estimatedCost: 'Free'
    });
  } else {
    fundingScore = 8;
    fundingStatus = 'partial';
    fundingDetails = `Cost ₹${(projectCost / 100000).toFixed(2)}L is below standard minimum of ₹${(minCost / 100000).toFixed(2)}L.`;
    whyItMatches.push(`Accessible entry threshold: Scheme can accommodate your seed funding needs.`);
    passedCriteria.push({
      criterion: 'Project Funding Fit',
      valueFound: `₹${(projectCost / 100000).toFixed(2)} Lakhs`
    });
  }
  totalScoreWeight += 15;
  earnedScoreWeight += fundingScore;
  factorBreakdown.push({
    factorName: 'Funding Requirement Match',
    status: fundingStatus,
    score: fundingScore,
    maxScore: 15,
    details: fundingDetails
  });

  // -------------------------------------------------------------
  // FACTOR 7: Income Criteria Match (Weight: 10)
  // -------------------------------------------------------------
  let incomeScore = 10;
  let incomeStatus: 'pass' | 'partial' | 'fail' = 'pass';
  let incomeDetails = scheme.incomeCriteria || 'No family income limit specified';

  if (scheme.rules.maxAnnualTurnover && profile.annualTurnover > scheme.rules.maxAnnualTurnover) {
    incomeScore = 2;
    incomeStatus = 'fail';
    hasCriticalIneligibility = true;
    incomeDetails = `Turnover ₹${(profile.annualTurnover / 100000).toFixed(2)}L exceeds turnover ceiling of ₹${(scheme.rules.maxAnnualTurnover / 100000).toFixed(2)}L.`;
    failedCriteria.push({
      criterion: 'Annual Turnover Limit Exceeded',
      reason: `Scheme is restricted to enterprises with annual turnover up to ₹${(scheme.rules.maxAnnualTurnover / 100000).toFixed(2)} Lakhs.`,
      currentValue: `₹${(profile.annualTurnover || 0).toLocaleString('en-IN')}`,
      requiredValue: `Up to ₹${(scheme.rules.maxAnnualTurnover || 0).toLocaleString('en-IN')}`,
      gapType: 'Scheme Mismatch',
      howToFix: 'Select mainstream MSME scaling facilities such as CGTMSE or commercial bank term loans.',
      actionSteps: [
        'Apply for commercial MSME term loans backed by CGTMSE credit guarantee with no turnover caps.',
        'Explore Technology Upgradation Fund Scheme (TUFS) or ZED certification subsidies for mature businesses.',
        'File audited balance sheets for past 2 years to accelerate prime rate bank sanction.'
      ],
      fixTimeline: 'Immediate',
      fixCost: 'Free',
      alternativeSchemes: [
        {
          schemeCode: 'CGTMSE',
          schemeName: 'CGTMSE Scale-Up Credit Guarantee',
          matchScore: 94,
          reason: 'Accommodates expanding enterprises with higher turnover up to small/medium thresholds.',
          advantage: 'No rigid low turnover ceiling'
        }
      ]
    });
    missingRequirements.push({
      requirement: `Turnover within ₹${(scheme.rules.maxAnnualTurnover / 100000).toFixed(0)} Lakhs`,
      currentStatus: `₹${(profile.annualTurnover / 100000).toFixed(2)} Lakhs`,
      remedyAction: 'Opt for commercial MSE credit schemes without turnover ceilings.',
      estimatedTimeline: 'Immediate',
      estimatedCost: 'Free'
    });
  } else {
    whyItMatches.push(`Income criteria satisfied: Scheme has ${scheme.incomeCriteria ? scheme.incomeCriteria.toLowerCase() : 'no disqualifying income caps'}.`);
    passedCriteria.push({
      criterion: 'Income / Turnover Criteria',
      valueFound: 'Within permissible limits'
    });
  }
  totalScoreWeight += 10;
  earnedScoreWeight += incomeScore;
  factorBreakdown.push({
    factorName: 'Income Criteria Match',
    status: incomeStatus,
    score: incomeScore,
    maxScore: 10,
    details: incomeDetails
  });

  // -------------------------------------------------------------
  // FACTOR 8: Document Readiness (Weight: 15)
  // -------------------------------------------------------------
  const docLabels: Record<keyof DocumentChecklist, string> = {
    aadhaarCard: 'Aadhaar Card',
    panCard: 'PAN Card',
    bankAccountActive: 'Active Bank Account',
    udyamRegistration: 'Udyam MSME Certificate',
    casteCertificate: 'Caste Certificate (SC/ST/OBC)',
    incomeCertificate: 'Income Certificate',
    bankStatement6Months: '6 Months Bank Statement',
    projectReportDPR: 'Detailed Project Report (DPR)',
    landOrRentAgreement: 'Premises Lease/Rent Agreement',
    electricityBill: 'Electricity Bill',
    disabilityCertificate: 'Disability Certificate (PwD)',
    gstRegistration: 'GSTIN Registration Certificate',
    itReturns2Years: 'Income Tax Returns (2 Years)',
    skillTrainingCertificate: 'Skill / EDP Training Certificate'
  };

  const reqDocs = scheme.rules.requiredDocuments || ['aadhaarCard', 'panCard', 'projectReportDPR', 'bankStatement6Months'];
  const missingDocKeys = reqDocs.filter(docKey => !profile.documents[docKey]);
  let docScore = 0;
  let docStatus: 'pass' | 'partial' | 'fail' = 'pass';
  let docDetails = '';

  if (missingDocKeys.length === 0) {
    docScore = 15;
    docStatus = 'pass';
    docDetails = `All ${reqDocs.length} required documents are verified and available.`;
    whyItMatches.push('Document readiness: You possess all core mandatory documents needed for immediate loan submission.');
    passedCriteria.push({
      criterion: 'Document Readiness',
      valueFound: '100% of required documents ready'
    });
  } else {
    const fraction = (reqDocs.length - missingDocKeys.length) / reqDocs.length;
    docScore = Math.round(fraction * 15);
    docStatus = fraction >= 0.5 ? 'partial' : 'fail';
    docDetails = `${reqDocs.length - missingDocKeys.length}/${reqDocs.length} mandatory documents ready (${missingDocKeys.length} pending).`;

    missingDocKeys.forEach(docKey => {
      let fixHow = 'Apply online via official portal or nearest CSC';
      let fixDays = '3 to 7 days';
      let fixPrice = 'Free / Nominal fee';
      let steps: string[] = [];

      if (docKey === 'udyamRegistration') {
        fixHow = 'Register instantly and 100% free at udyamregistration.gov.in using Aadhaar OTP.';
        fixDays = '15 minutes';
        fixPrice = 'Free (₹0)';
        steps = [
          'Step 1: Open udyamregistration.gov.in (Official Ministry portal).',
          'Step 2: Enter your 12-digit Aadhaar number and verify with mobile OTP.',
          'Step 3: Enter PAN and enterprise details (NIC code for your business).',
          'Step 4: Submit to receive instant 12-digit Udyam Registration Certificate.'
        ];
      } else if (docKey === 'panCard') {
        fixHow = 'Apply online via NSDL / UTIITSL portal (Form 49A) or get instant e-PAN with Aadhaar.';
        fixDays = '1 day (Instant e-PAN) to 7 days (Physical)';
        fixPrice = 'Free (e-PAN) / ₹107 (Physical)';
        steps = [
          'Step 1: Open Income Tax e-Filing portal for Instant e-PAN.',
          'Step 2: Enter Aadhaar number and authenticate via OTP.',
          'Step 3: Download digital e-PAN PDF within 10 minutes.',
          'Step 4: Update profile with new PAN.'
        ];
      } else if (docKey === 'aadhaarCard') {
        fixHow = 'Update Aadhaar demographic details or mobile link at nearest Aadhaar Seva Kendra / Post Office.';
        fixDays = '2 - 3 days';
        fixPrice = '₹50';
        steps = [
          'Step 1: Locate nearest Aadhaar Seva Kendra or post office.',
          'Step 2: Ensure active mobile number is linked for OTP verification.',
          'Step 3: Download updated e-Aadhaar from uidai.gov.in.'
        ];
      } else if (docKey === 'casteCertificate') {
        fixHow = 'Apply on your State e-District portal or nearest CSC/Tehsil.';
        fixDays = '7 - 14 days';
        fixPrice = '₹30 - ₹50';
        steps = [
          'Step 1: Log in to your State e-District portal (edistrict.gov.in).',
          'Step 2: Upload family caste proof, Aadhaar, and local verification affidavit.',
          'Step 3: Local Revenue Inspector / Tehsildar conducts inquiry and signs digitally.',
          'Step 4: Download QR-coded digital caste certificate.'
        ];
      } else if (docKey === 'incomeCertificate') {
        fixHow = 'Apply on State e-District portal or through local revenue office / CSC.';
        fixDays = '5 - 10 days';
        fixPrice = '₹30 - ₹50';
        steps = [
          'Step 1: Apply on State e-District portal or CSC center.',
          'Step 2: Submit salary slip, ITR, or local Patwari income report.',
          'Step 3: Digital certificate issued with official validity.'
        ];
      } else if (docKey === 'projectReportDPR') {
        fixHow = 'Generate automated DPR via SchemeSathi tool or request standard DIC format.';
        fixDays = '1 - 2 days';
        fixPrice = 'Free';
        steps = [
          'Step 1: Use SchemeSathi DPR Builder or consult local DIC officer.',
          'Step 2: Include machinery quotation, 3-year projected cash flow, and break-even point.',
          'Step 3: Export PDF format signed by applicant for bank submission.'
        ];
      } else if (docKey === 'bankStatement6Months') {
        fixHow = 'Download 6-month transaction statement from netbanking or obtain stamped copy from bank branch.';
        fixDays = '1 day';
        fixPrice = 'Free';
        steps = [
          'Step 1: Log in to internet/mobile banking or visit home branch.',
          'Step 2: Download PDF statement for the preceding 6 consecutive calendar months.',
          'Step 3: Ensure bank seal & branch signature if applying offline.'
        ];
      } else if (docKey === 'gstRegistration') {
        fixHow = 'Apply on gst.gov.in (mandatory if annual turnover > ₹20L/₹40L).';
        fixDays = '3 - 5 days';
        fixPrice = 'Free';
        steps = [
          'Step 1: Go to gst.gov.in -> Services -> Registration -> New Registration.',
          'Step 2: Complete Part A with PAN, email, and mobile OTP.',
          'Step 3: Complete Part B by uploading business address proof and photos.',
          'Step 4: ARN generated; GSTIN certificate issued in 3 working days.'
        ];
      } else if (docKey === 'skillTrainingCertificate') {
        fixHow = 'Enroll in free 5-10 day EDP training at nearest RSETI / PMKVY center.';
        fixDays = '5 - 10 days';
        fixPrice = 'Free';
        steps = [
          'Step 1: Find nearest Rural Self Employment Training Institute (RSETI) or KVIC center.',
          'Step 2: Complete short 5-day Entrepreneurship Development Programme (EDP).',
          'Step 3: Receive government certificate to claim EDP compliance.'
        ];
      } else {
        steps = [
          `Step 1: Prepare ${docLabels[docKey]} following standard official guidelines.`,
          'Step 2: Scan document clearly in PDF/JPG format under 2MB.',
          'Step 3: Upload to your SchemeSathi dossier.'
        ];
      }

      failedCriteria.push({
        criterion: `Missing Document: ${docLabels[docKey]}`,
        reason: `${docLabels[docKey]} is mandatory for bank sanction under ${scheme.code}.`,
        currentValue: 'Not uploaded / pending',
        requiredValue: 'Available & verified',
        gapType: 'Fixable Gap',
        howToFix: fixHow,
        actionSteps: steps,
        fixTimeline: fixDays,
        fixCost: fixPrice
      });

      missingRequirements.push({
        requirement: docLabels[docKey],
        currentStatus: 'Not Uploaded',
        remedyAction: fixHow,
        estimatedTimeline: fixDays,
        estimatedCost: fixPrice
      });
    });
  }
  totalScoreWeight += 15;
  earnedScoreWeight += docScore;
  factorBreakdown.push({
    factorName: 'Document Readiness',
    status: docStatus,
    score: docScore,
    maxScore: 15,
    details: docDetails
  });

  // -------------------------------------------------------------
  // Overall Match Calculation & Status Classification
  // -------------------------------------------------------------
  const matchScore = totalScoreWeight > 0 ? Math.round((earnedScoreWeight / totalScoreWeight) * 100) : 100;

  let eligibilityStatus: EligibilityStatus = 'Eligible';
  if (hasCriticalIneligibility) {
    eligibilityStatus = 'Not Eligible';
  } else if (matchScore < 80 || missingDocKeys.length > 0 || failedCriteria.length > 0) {
    eligibilityStatus = 'Partially Eligible';
  } else {
    eligibilityStatus = 'Eligible';
  }

  const isEligible = eligibilityStatus === 'Eligible';

  // Financial Subsidies & Benefits Calculation
  let applicableSubsidyPercent = 0;
  if (isSpecial) {
    applicableSubsidyPercent = profile.isRuralArea ? scheme.subsidyRate.specialRural : scheme.subsidyRate.specialUrban;
  } else {
    applicableSubsidyPercent = profile.isRuralArea ? scheme.subsidyRate.generalRural : scheme.subsidyRate.generalUrban;
  }

  const potentialSubsidyAmount = Math.round(projectCost * (applicableSubsidyPercent / 100));
  const applicableMarginPercent = isSpecial ? scheme.marginMoneyPercent.special : scheme.marginMoneyPercent.general;
  const requiredOwnContribution = Math.round(projectCost * (applicableMarginPercent / 100));
  const potentialLoanAmount = Math.max(0, projectCost - requiredOwnContribution);

  const annualInterestRate = Math.max(0.04, 0.095 - (scheme.interestSubventionPercent / 100));
  const monthlyRate = annualInterestRate / 12;
  const totalMonths = scheme.repaymentPeriodYears * 12;
  
  let estimatedEmiMonthly = 0;
  if (potentialLoanAmount > 0 && totalMonths > 0) {
    estimatedEmiMonthly = Math.round(
      (potentialLoanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
      (Math.pow(1 + monthlyRate, totalMonths) - 1)
    );
  }

  const benefits: string[] = [];
  if (applicableSubsidyPercent > 0) {
    benefits.push(`${applicableSubsidyPercent}% Direct Capital Subsidy (Up to ₹${(potentialSubsidyAmount / 100000).toFixed(2)} Lakhs)`);
  }
  if (scheme.collateralFree) {
    benefits.push('100% Collateral-Free (No mortgage or property deed required)');
  }
  if (scheme.interestSubventionPercent > 0) {
    benefits.push(`${scheme.interestSubventionPercent}% Interest Subvention concession from Ministry`);
  }
  if (applicableMarginPercent <= 5) {
    benefits.push(`Low Promoter Margin (Only ${applicableMarginPercent}% own contribution)`);
  }
  benefits.push(`${scheme.repaymentPeriodYears} Years Repayment Period with ${scheme.moratoriumMonths} Months Moratorium`);

  const fundingSupportAvailable: FundingSupportAvailable = {
    maxFundingAmount: scheme.maxFunding || scheme.maxProjectCost || 5000000,
    supportTypeDescription: scheme.supportType || 'Concessional Bank Loan & Capital Subsidy',
    subsidyPercentage: applicableSubsidyPercent,
    maxSubsidyAmount: potentialSubsidyAmount,
    promoterMarginPercentage: applicableMarginPercent,
    estimatedLoanAmount: potentialLoanAmount,
    estimatedMonthlyEmi: estimatedEmiMonthly,
    collateralFree: scheme.collateralFree,
    moratoriumPeriod: `${scheme.moratoriumMonths} Months`,
    repaymentDuration: `${scheme.repaymentPeriodYears} Years`
  };

  return {
    schemeId: scheme.id,
    schemeCode: scheme.code,
    schemeName: scheme.name,
    isEligible,
    eligibilityStatus,
    matchScore,
    matchPercentage: matchScore,
    whyItMatches: whyItMatches.length > 0 ? whyItMatches : ['Profile aligns with basic scheme guidelines.'],
    benefits,
    fundingSupportAvailable,
    missingRequirements,
    factorBreakdown,
    officialApplicationLink: scheme.officialApplicationLink || scheme.officialPortalUrl,
    passedCriteria,
    failedCriteria,
    potentialSubsidyAmount,
    potentialLoanAmount,
    requiredOwnContribution,
    estimatedEmiMonthly,
    keyBenefits: benefits
  };
}

export function evaluateAllSchemes(profile: EntrepreneurProfile, schemes: Scheme[]): EligibilityResult[] {
  return schemes.map(scheme => evaluateSchemeEligibility(scheme, profile));
}

/**
 * Returns the top 3 to 5 ranked scheme recommendations for an entrepreneur profile.
 * Rule-based sorting prioritizes match score and eligibility status.
 */
export function getTopSchemeRecommendations(
  profile: EntrepreneurProfile,
  schemes: Scheme[],
  topCount = 5
): {
  scheme: Scheme;
  eligibility: EligibilityResult;
}[] {
  const evaluated = schemes.map(scheme => ({
    scheme,
    eligibility: evaluateSchemeEligibility(scheme, profile)
  }));

  // Sort: Eligible first, then Partially Eligible, then Not Eligible; secondary sort by matchScore descending
  const statusPriority: Record<EligibilityStatus, number> = {
    'Eligible': 3,
    'Partially Eligible': 2,
    'Not Eligible': 1
  };

  evaluated.sort((a, b) => {
    const statusDiff = statusPriority[b.eligibility.eligibilityStatus] - statusPriority[a.eligibility.eligibilityStatus];
    if (statusDiff !== 0) return statusDiff;
    return b.eligibility.matchScore - a.eligibility.matchScore;
  });

  const targetCount = Math.max(3, Math.min(topCount, 5));
  return evaluated.slice(0, targetCount);
}

export function calculateReadinessScore(profile: EntrepreneurProfile): ReadinessScoreResult {
  return computeApplicationReadiness(profile);
}

export const calculateApplicationReadinessScore = calculateReadinessScore;

export function optimizeSchemeCombinations(profile: EntrepreneurProfile, schemes: Scheme[]): SchemeCombinationOptimization {
  return optimizeSupportCombinations(profile, schemes);
}

