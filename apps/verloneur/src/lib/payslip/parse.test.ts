import { describe, expect, it } from "vitest";
import { amounts, parsePayslip } from "./parse";

// Made-up payslips in the layout social secretariats use (no real person's data).
const DUTCH = `
Basismaandloon: € 3.120,00            Looncategorie: b
Code Omschrijving                          Dagen    Uren      Bedragen
1010 gewerkt                                 18    144,00     2.553,82
1260 wettelijke vakantie bediende             4     32,00       566,18
     totaal bruto                                              3.120,00
2500 bijdrage voor sociale zekerheid (rsz)                      -407,78
2509 werkbonus                                                    61,49
     belastbaar                                                2.773,71
3500 voorheffing op normale bezoldigingen                       -530,12
3702 vermindering voorheffing op werkbonus                        20,38
3091 voordeel alle aard bedrijfswagen                            152,40
31D1 onkostenvergoed. thuiswerk                                  120,00
31D2 onkostenvergoeding internet/pc                               30,00
31D5 carwash                                                      15,00
3650 bijzondere bijdrage sociale zekerheid                       -20,14
3970 werknemersbijdrage maaltijdcheques                          -19,62
3091 voordeel alle aard bedrijfswagen                           -152,40
     nettoloon                                                 2.359,21
`;

const FRENCH = `
Salaire de base mensuel : 4 250,00 EUR       Ouvrier
Rémunération brute                                    4 250,00
Cotisation ONSS travailleur                           -599,95
Précompte professionnel                               -812,40
ATN voiture de société                                  98,20
Indemnité forfaitaire télétravail                      154,74
Quote-part travailleur chèques-repas                   -21,80
Enfants à charge : 2
Net à payer                                          2 976,79
`;

describe("amounts", () => {
  it("reads Belgian number formats", () => {
    expect(amounts("totaal bruto 2.964,00")).toEqual([2964]);
    expect(amounts("rsz -387,40")).toEqual([-387.4]);
    expect(amounts("inhouding 387,40-")).toEqual([-387.4]);
    expect(amounts("Salaire 4 250,00 EUR")).toEqual([4250]);
    expect(amounts("Code 3500 zonder bedrag")).toEqual([]);
  });

  it("accepts a dot for decimals, as text recognition sometimes reads it", () => {
    expect(amounts("voordeel alle aard bedrijfswagen 138.90")).toEqual([138.9]);
    expect(amounts("nettoloon 2.443.72")).toEqual([2443.72]);
    expect(amounts("vakantie bediende 7 56.00 943.09").at(-1)).toBe(943.09);
  });

  it("doesn't read a date as an amount", () => {
    expect(amounts("periode 01.11.2026")).toEqual([]);
  });

  it("keeps the amount column last when days and hours come first", () => {
    expect(amounts("1010 gewerkt 18 144,00 2.553,82").at(-1)).toBe(2553.82);
  });
});

describe("parsePayslip (Dutch)", () => {
  const p = parsePayslip(DUTCH);

  it("takes the base salary as gross", () => {
    expect(p.values.gross).toBe(3120);
    expect(p.payslipGross).toBe(3120);
  });

  it("finds the statuut from the holiday line", () => {
    expect(p.values.status).toBe("bediende");
  });

  it("reads the company car once, though it is listed twice", () => {
    expect(p.values.companyCar).toBe(152.4);
    expect(
      p.findings.find((f) => f.field === "companyCar")?.source,
    ).toHaveLength(2);
  });

  it("counts meal vouchers from the own share (€ 1,09 each)", () => {
    expect(p.values.mealVoucherDays).toBe(18);
  });

  it("adds up the tax-free allowances, without the car or deductions", () => {
    expect(p.values.allowances).toBe(165);
    const sources = p.findings.find((f) => f.field === "allowances")?.source;
    expect(sources).toHaveLength(3);
  });

  it("keeps the net pay for comparison", () => {
    expect(p.payslipNet).toBe(2359.21);
  });

  it("doesn't guess the household", () => {
    expect(p.values.household).toBeUndefined();
    expect(p.values.children).toBeUndefined();
  });
});

describe("parsePayslip (French)", () => {
  const p = parsePayslip(FRENCH);

  it("reads a French payslip", () => {
    expect(p.values.gross).toBe(4250);
    expect(p.values.status).toBe("arbeider");
    expect(p.values.companyCar).toBe(98.2);
    expect(p.values.allowances).toBe(154.74);
    expect(p.values.mealVoucherDays).toBe(20);
    expect(p.values.children).toBe(2);
    expect(p.payslipNet).toBe(2976.79);
  });
});

describe("parsePayslip (fallbacks)", () => {
  it("uses the total gross when there is no base salary", () => {
    expect(
      parsePayslip("Brutoloon 2.500,00\nNetto te betalen 1.980,00").values
        .gross,
    ).toBe(2500);
  });

  it("finds nothing in unrelated text", () => {
    const p = parsePayslip("Boodschappenlijst\nmelk 1,20\nbrood 2,40");
    expect(p.findings).toEqual([]);
    expect(p.payslipNet).toBeUndefined();
  });
});

describe("parsePayslip (payslip's own amounts)", () => {
  it("reads each line for the comparison", () => {
    expect(parsePayslip(DUTCH).lines).toEqual({
      rsz: 407.78,
      workBonus: 61.49,
      taxable: 2773.71,
      withholding: 530.12,
      fiscalWorkBonus: 20.38,
      bbsz: 20.14,
    });
  });

  it("reads the French lines too", () => {
    const lines = parsePayslip(FRENCH).lines;
    expect(lines.rsz).toBe(599.95);
    expect(lines.withholding).toBe(812.4);
  });
});

describe("parsePayslip (meal voucher value)", () => {
  it("reads the value when the payslip states it", () => {
    const p = parsePayslip(
      "werknemersbijdrage maaltijdcheques -21,80\nwaarde maaltijdcheque 8,00",
    );
    expect(p.values.mealVoucherDays).toBe(20);
    expect(p.values.mealVoucherValue).toBe(8);
  });

  it("works it out from the employer's part", () => {
    const p = parsePayslip(
      "werknemersbijdrage maaltijdcheques -16,35\nwerkgeversbijdrage maaltijdcheques 103,65",
    );
    expect(p.values.mealVoucherValue).toBe(8);
  });

  it("leaves the value alone when the payslip doesn't show it", () => {
    expect(parsePayslip(DUTCH).values.mealVoucherValue).toBeUndefined();
  });
});
