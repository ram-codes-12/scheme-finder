import {
  StartupCostBreakdown,
  PersonalFundingInput,
  LoanParametersInput,
  BusinessForecastInput,
  FinancialHealthReport,
  FinancialRiskLevel,
  BusinessSector,
  EnterpriseStage,
  EntrepreneurProfile
} from '../types';

/**
 * Standard reducing-balance Monthly EMI calculation
 * EMI = [P * r * (1+r)^n] / [(1+r)^n - 1]
 * @param principal Loan principal amount P in INR
 * @param annualInterestRate Annual interest rate in percentage (e.g. 9.5 for 9.5%)
 * @param tenureYears Loan tenure in years (e.g. 5)
 */
export function calculateReducingBalanceEmi(
  principal: number,
  annualInterestRate: number,
  tenureYears: number
): number {
  if (principal <= 0 || tenureYears <= 0) return 0;
  if (annualInterestRate <= 0) {
    const totalMonths = tenureYears * 12;
    return totalMonths > 0 ? Math.round(principal / totalMonths) : 0;
  }

  const monthlyRate = annualInterestRate / (12 * 100);
  const totalMonths = tenureYears * 12;

  const numerator = principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths);
  const denominator = Math.pow(1 + monthlyRate, totalMonths) - 1;

  if (denominator === 0) return 0;
  return Math.round(numerator / denominator);
}

/**
 * Computes complete Financial Health Report, risk classification, and ratios
 */
export function generateFinancialHealthReport(
  startupCost: StartupCostBreakdown,
  personalFunding: PersonalFundingInput,
  loanParams: LoanParametersInput,
  forecast: BusinessForecastInput
): FinancialHealthReport {
  // 1. Total Startup Cost
  const totalStartupCost = Math.max(
    0,
    (startupCost.equipment || 0) +
    (startupCost.shopSetup || 0) +
    (startupCost.rawMaterial || 0) +
    (startupCost.licensesRegistration || 0) +
    (startupCost.marketing || 0) +
    (startupCost.otherExpenses || 0)
  );

  // 2. Funding Gap
  const ownInvestment = Math.max(0, personalFunding.ownSavingsInvestment || 0);
  const fundingGap = Math.max(0, totalStartupCost - ownInvestment);

  // 3. Recommended Funding Requirement (covers funding gap, minimum 0)
  const recommendedFunding = fundingGap;
  const loanPrincipal = loanParams.requiredLoanAmount > 0 
    ? loanParams.requiredLoanAmount 
    : fundingGap;

  // 4. Monthly Profit
  const monthlyRevenue = Math.max(0, forecast.expectedMonthlyRevenue || 0);
  const monthlyExpenses = Math.max(0, forecast.expectedMonthlyExpenses || 0);
  const monthlyProfit = monthlyRevenue - monthlyExpenses;

  // 5. Monthly EMI
  const monthlyEmi = calculateReducingBalanceEmi(
    loanPrincipal,
    loanParams.annualInterestRate,
    loanParams.loanTenureYears
  );

  const totalMonths = (loanParams.loanTenureYears || 5) * 12;
  const totalRepayment = monthlyEmi * totalMonths;
  const totalInterest = Math.max(0, totalRepayment - loanPrincipal);
  const netProfitAfterEmi = monthlyProfit - monthlyEmi;

  // 6. EMI to Profit Ratio
  let emiToProfitRatio = 0;
  if (monthlyProfit > 0) {
    emiToProfitRatio = Math.round((monthlyEmi / monthlyProfit) * 1000) / 10; // e.g. 28.5%
  } else if (monthlyEmi > 0) {
    emiToProfitRatio = 999; // Represents infinite / unsustainable debt burden
  } else {
    emiToProfitRatio = 0;
  }

  const profitMarginPercent = monthlyRevenue > 0
    ? Math.round((monthlyProfit / monthlyRevenue) * 1000) / 10
    : 0;

  // 7. Risk Classification & Diagnostic Engine
  const riskRationale: string[] = [];
  const strengths: string[] = [];
  const actionRecommendations: string[] = [];

  let riskLevel: FinancialRiskLevel = 'LOW RISK';
  let riskScore = 15; // default low base

  const ownInvestmentRatio = totalStartupCost > 0 
    ? (ownInvestment / totalStartupCost) * 100 
    : 0;

  // Evaluate Profitability
  if (monthlyProfit <= 0) {
    riskLevel = 'HIGH RISK';
    riskScore += 50;
    riskRationale.push('Expected monthly operating profit is zero or negative. Expenses equal or exceed revenue before debt service.');
    actionRecommendations.push('Review unit economics, pricing strategy, and reduce fixed monthly overheads to establish positive operational profit.');
  } else {
    strengths.push(`Positive monthly operating profit of ₹${monthlyProfit.toLocaleString('en-IN')} (${profitMarginPercent}% margin).`);
  }

  // Evaluate Debt Service & EMI Cushion
  if (monthlyProfit > 0 && monthlyEmi > 0) {
    if (netProfitAfterEmi <= 0) {
      riskLevel = 'HIGH RISK';
      riskScore += 45;
      riskRationale.push(`Monthly EMI (₹${monthlyEmi.toLocaleString('en-IN')}) exceeds operating profit (₹${monthlyProfit.toLocaleString('en-IN')}). Business cannot service debt from cash flows.`);
      actionRecommendations.push('Extend loan tenure to reduce monthly EMI, negotiate lower interest rates via government interest subvention, or increase own equity.');
    } else if (emiToProfitRatio > 50) {
      riskLevel = 'HIGH RISK';
      riskScore += 35;
      riskRationale.push(`High EMI-to-Profit Ratio (${emiToProfitRatio}%). Over 50% of operating profit is consumed by loan repayment, leaving insufficient working buffer.`);
      actionRecommendations.push('Lower the loan ticket size by phasing capital expenditure or apply for PMEGP capital subsidy to reduce debt principal.');
    } else if (emiToProfitRatio > 35) {
      if (riskLevel !== 'HIGH RISK') riskLevel = 'MODERATE RISK';
      riskScore += 20;
      riskRationale.push(`Moderate EMI-to-Profit Ratio (${emiToProfitRatio}%). Manageable, but vulnerable to unexpected dips in monthly revenue.`);
      actionRecommendations.push('Maintain a 3-month operating expense emergency reserve and seek government schemes with moratorium grace periods.');
    } else {
      strengths.push(`Healthy EMI-to-Profit ratio (${emiToProfitRatio}%). Well within the safe banker benchmark of ≤ 35%.`);
      strengths.push(`Retained net monthly cash buffer of ₹${netProfitAfterEmi.toLocaleString('en-IN')} after paying EMI.`);
    }
  }

  // Evaluate Own Investment / Promoter Margin
  if (totalStartupCost > 0) {
    if (ownInvestmentRatio < 5) {
      if (riskLevel !== 'HIGH RISK') riskLevel = 'HIGH RISK';
      riskScore += 25;
      riskRationale.push(`Very low promoter contribution (${ownInvestmentRatio.toFixed(1)}%). Statutory schemes and banks require minimum 5% to 10% promoter equity.`);
      actionRecommendations.push('Boost personal funding or arrange co-applicant capital to meet the mandatory 5%-10% promoter margin.');
    } else if (ownInvestmentRatio < 10) {
      if (riskLevel === 'LOW RISK') riskLevel = 'MODERATE RISK';
      riskScore += 10;
      riskRationale.push(`Promoter contribution is ${ownInvestmentRatio.toFixed(1)}%. Suitable for special category PMEGP, but commercial banks prefer ≥ 10%-15%.`);
    } else {
      strengths.push(`Strong promoter equity margin of ${ownInvestmentRatio.toFixed(1)}% (₹${ownInvestment.toLocaleString('en-IN')}).`);
    }
  }

  // Cap risk score between 5 and 95
  riskScore = Math.min(95, Math.max(10, riskScore));

  if (actionRecommendations.length === 0) {
    actionRecommendations.push('Proceed with scheme application and prepare Detailed Project Report (DPR) aligned with these financial projections.');
    actionRecommendations.push('Leverage government interest subvention schemes (e.g. PMEGP / MUDRA) to optimize repayment costs.');
  }

  return {
    totalStartupCost,
    ownInvestment,
    fundingGap,
    recommendedFunding,
    annualInterestRate: loanParams.annualInterestRate,
    loanTenureYears: loanParams.loanTenureYears,
    monthlyEmi,
    totalRepayment,
    totalInterest,
    expectedMonthlyRevenue: monthlyRevenue,
    expectedMonthlyExpenses: monthlyExpenses,
    expectedMonthlyProfit: monthlyProfit,
    netProfitAfterEmi,
    emiToProfitRatio,
    profitMarginPercent,
    financialRiskLevel: riskLevel,
    riskScore,
    riskRationale,
    strengths,
    actionRecommendations
  };
}

/**
 * Helper to get default startup cost allocation for sector
 */
export function getSectorDefaultCosts(sector: BusinessSector, totalCost = 1500000): StartupCostBreakdown {
  switch (sector) {
    case 'Manufacturing':
      return {
        equipment: Math.round(totalCost * 0.50),
        shopSetup: Math.round(totalCost * 0.15),
        rawMaterial: Math.round(totalCost * 0.20),
        licensesRegistration: Math.round(totalCost * 0.03),
        marketing: Math.round(totalCost * 0.05),
        otherExpenses: Math.round(totalCost * 0.07)
      };
    case 'Agro & Food Processing':
      return {
        equipment: Math.round(totalCost * 0.45),
        shopSetup: Math.round(totalCost * 0.15),
        rawMaterial: Math.round(totalCost * 0.25),
        licensesRegistration: Math.round(totalCost * 0.04), // FSSAI, pollution
        marketing: Math.round(totalCost * 0.04),
        otherExpenses: Math.round(totalCost * 0.07)
      };
    case 'Service':
    case 'Technology & Innovations':
      return {
        equipment: Math.round(totalCost * 0.30),
        shopSetup: Math.round(totalCost * 0.25),
        rawMaterial: Math.round(totalCost * 0.05),
        licensesRegistration: Math.round(totalCost * 0.05),
        marketing: Math.round(totalCost * 0.20),
        otherExpenses: Math.round(totalCost * 0.15)
      };
    case 'Trading / Retail':
      return {
        equipment: Math.round(totalCost * 0.15),
        shopSetup: Math.round(totalCost * 0.25),
        rawMaterial: Math.round(totalCost * 0.45), // Inventory
        licensesRegistration: Math.round(totalCost * 0.03),
        marketing: Math.round(totalCost * 0.05),
        otherExpenses: Math.round(totalCost * 0.07)
      };
    case 'Artisan & Handicrafts':
    case 'Textiles & Handloom':
      return {
        equipment: Math.round(totalCost * 0.35),
        shopSetup: Math.round(totalCost * 0.15),
        rawMaterial: Math.round(totalCost * 0.35),
        licensesRegistration: Math.round(totalCost * 0.02),
        marketing: Math.round(totalCost * 0.06),
        otherExpenses: Math.round(totalCost * 0.07)
      };
    default:
      return {
        equipment: Math.round(totalCost * 0.40),
        shopSetup: Math.round(totalCost * 0.20),
        rawMaterial: Math.round(totalCost * 0.20),
        licensesRegistration: Math.round(totalCost * 0.05),
        marketing: Math.round(totalCost * 0.08),
        otherExpenses: Math.round(totalCost * 0.07)
      };
  }
}
