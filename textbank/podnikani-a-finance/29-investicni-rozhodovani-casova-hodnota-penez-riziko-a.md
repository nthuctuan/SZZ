# 29. Investiční rozhodování, časová hodnota peněz, riziko a hodnocení efektivnosti investic

*Okruh: Podnikání a finance* · [Přehled otázek](README.md)

**Znění otázky:** Řízení dlouhodobého majetku – investiční rozhodování. Druhy investic, metody hodnocení investic. Vliv času a výčet možných rizik na podnikání (základní analytické metody, kvantifikace vlivu času, časová hodnota peněz, teorie portfolia a model CAPM). Metody vyhodnocení efektivnosti reálných i finančních investic (statické a dynamické pohledy).

> **Shrnutí.** Investice je dnešní výdaj, od kterého firma čeká příjmy v budoucnu. Investiční rozhodování o dlouhodobém majetku je proto rozhodování pod tlakem času a rizika. Investice se dělí na reálné a finanční a podle účelu na obnovovací, rozvojové a strategické. Protože koruna dnes má větší hodnotu než koruna za rok, budoucí peněžní toky se diskontují (časová hodnota peněz). Riziko se popisuje rozptylem výsledků a analyzuje citlivostní analýzou, scénáři, rozhodovacími stromy nebo simulací. Teorie portfolia ukazuje, že rozložení investic snižuje riziko, a CAPM určuje požadovaný výnos podle systematického rizika (beta). Efektivnost investic hodnotí statické metody (průměrná výnosnost, prostá doba návratnosti) a dynamické metody, které počítají s časem: čistá současná hodnota (NPV), vnitřní výnosové procento (IRR), index ziskovosti a diskontovaná doba návratnosti. Rozhodující kritérium je kladná NPV.

*Osnova: řízení dlouhodobého majetku a investiční proces → druhy investic → časová hodnota peněz → rizika a analytické metody → teorie portfolia a CAPM → statické metody → dynamické metody → hodnocení finančních investic.*

Modelová Truhlárna Dub s.r.o. zvažuje svou první CNC frézku za 1,2 mil. Kč (otázka [18](18-dlouhodoby-majetek-vymezeni-porizeni-oceneni-odpisy-a.md)). Ušetří práci a umožní víc zakázek. Majitel Tomáš odhaduje peněžní tok 350 000 Kč ročně po dobu 5 let a kapitál ho stojí asi 9 % ročně (WACC, otázka [27](27-optimalizace-majetkove-a-financni-struktury-podniku.md)). Vydělá frézka víc, než stojí peníze, které do ní vloží? A co když se odhad zakázek nepovede?

## Řízení dlouhodobého majetku a investiční proces

Dlouhodobý majetek váže kapitál na roky a o budoucnosti firmy rozhoduje víc než běžný provoz. Chybnou investici nelze snadno vrátit.

Fáze investičního procesu:

- **předinvestiční**: hledání příležitostí, studie proveditelnosti, odhad peněžních toků, výběr varianty;
- **investiční (realizační)**: financování, nákup nebo výstavba, uvedení do provozu;
- **provozní**: využívání majetku, sledování skutečných výsledků proti plánu;
- **likvidační**: prodej nebo vyřazení majetku na konci životnosti.

## Druhy investic

- podle **formy**: **reálné** (hmotné: stroje, budovy; nehmotné: software, licence, výzkum) a **finanční** (akcie, dluhopisy, podíly);
- podle **účelu**: **obnovovací** (náhrada opotřebovaného), **rozvojové** (nové kapacity, nové výrobky), **strategické** (vstup na nový trh, akvizice), **povinné** (ekologie, bezpečnost, předpisy);
- podle **vztahu mezi projekty**: **nezávislé**, **vzájemně se vylučující** (buď frézka, nebo outsourcing), **závislé** (jeden projekt podmiňuje druhý);
- podle **územního hlediska**: tuzemské a zahraniční.

## Vliv času: kvantifikace vlivu času a časová hodnota peněz

Koruna dnes má větší hodnotu než koruna za rok, protože ji lze uložit a zhodnotit, protože inflace snižuje kupní sílu a protože budoucí příjem je nejistý.

- **budoucí hodnota** (úročení): $\text{FV} = \text{PV} \times {\left( 1 + i \right)}^{n}$; 1 mil. Kč při 4 % za 5 let → 1,217 mil. Kč;
- **současná hodnota** (diskontování): $\text{PV} = \frac{\text{FV}}{{\left( 1 + i \right)}^{n}}$; 1 mil. Kč za 5 let při 4 % má dnes hodnotu 0,822 mil. Kč;
- **anuita**: stejná platba každý rok; $\text{PV} = A \times \frac{1 - {\left( 1 + i \right)}^{- n}}{i}$;
- **perpetuita** (věčná renta): $\text{PV} = \frac{A}{i}$;
- **diskontní sazba** = požadovaná výnosnost, u projektů firmy obvykle WACC, zvýšená o rizikovou přirážku u rizikovějších projektů.

> **Výpočet: milion teď, nebo 1,2 milionu za pět let?** Kupec nabízí Tomášovi za starý pozemek 1 mil. Kč hned, druhý 1,2 mil. Kč za pět let. Při úroku 4 % má pozdější částka dnešní hodnotu 1 200 000 / 1,04<sup>5</sup> = 986 000 Kč. První nabídka je tedy lepší o 14 000 Kč. Při úroku 3 % by to vyšlo opačně, protože čekání by stálo méně.

## Výčet možných rizik a základní analytické metody

Riziko znamená, že skutečný výsledek se může lišit od očekávaného, a to oběma směry.

Druhy rizik:

- **tržní** (poptávka, ceny, konkurence), **provozní** (poruchy, chyby, dodávky), **finanční** (úroky, kurzy, likvidita), **legislativní a politické**, **přírodní**;
- **systematické (tržní) riziko**: dopadá na všechny firmy (recese, úrokové sazby), diverzifikací ho odstranit nelze;
- **nesystematické (jedinečné) riziko**: týká se jen jedné firmy nebo projektu, rozložením investic se snižuje.

Kvantifikace a analýza:

- **očekávaná hodnota**, **směrodatná odchylka** a **variační koeficient** (riziko na jednotku výnosu);
- **citlivostní analýza**: jak se změní NPV, když se změní jeden vstup (cena, objem, náklady);
- **scénáře**: pesimistický, realistický, optimistický;
- **rozhodovací strom**: postupná rozhodnutí a náhodné jevy s pravděpodobnostmi;
- **simulace Monte Carlo**: tisíce náhodných kombinací vstupů dají rozdělení NPV;
- úprava hodnocení: **riziková přirážka** k diskontní sazbě nebo **ekvivalent jistoty**.

> **Příklad: o pětinu méně zakázek.** Tomáš přepočítá frézku pro horší rok. Kdyby peněžní tok klesl z 350 000 na 280 000 Kč, vyšla by čistá současná hodnota −111 000 Kč. Hranice leží u 308 500 Kč, projekt tedy unese pokles jen o 12 %. Proto si ještě před nákupem domluví stálé odběratele, třeba hotel z otázky [24](24-naklady-pro-rozhodovani-a-kalkulacni-metody.md). Smlouva na odběr mu pomůže víc než přesnější tabulka.

> **Z praxe: tunel pod Lamanšským průlivem.** Tunel otevřený v roce 1994 stál o 80 % víc, než se plánovalo. Pro první rok provozu se čekalo 15,9 milionu cestujících ve vlacích Eurostar, v roce 1995 jich přijelo asi 2,9 milionu. Technicky je stavba úspěch a slouží dodnes. Pro první investory ale rozhodlo, že se spletly oba odhady najednou, výdaje i příjmy. Citlivostní analýza se proto má ptát i na souběh špatných zpráv.

## Teorie portfolia a model CAPM

**Teorie portfolia (H. Markowitz)**: investor neposuzuje aktivum samo, ale jeho přínos k celému portfoliu.

- riziko portfolia závisí na **korelaci** aktiv; čím nižší korelace, tím víc se výkyvy navzájem vyruší;
- **diverzifikace** snižuje nesystematické riziko, systematické zůstává;
- **efektivní hranice**: portfolia s nejvyšším výnosem pro danou úroveň rizika.

**CAPM (model oceňování kapitálových aktiv)**: požadovaný výnos odpovídá jen systematickému riziku.

- $r = r_{f} + \beta \times \left( r_{m} - r_{f} \right)$, kde r<sub>f</sub> je bezriziková sazba (státní dluhopisy), r<sub>m</sub> výnos trhu a **β** citlivost aktiva na pohyb trhu;
- β = 1: aktivum se hýbe s trhem; β > 1: výkyvy zesiluje; β < 1: tlumí;
- využití: náklady vlastního kapitálu ve WACC, diskontní sazba při oceňování podniku (otázka [30](30-ocenovani-podniku-a-majetku-metody-hodnota-a-cena-zakon-o.md)).

> **Výpočet: kolik má akcie vynést.** Státní dluhopis vynáší 4 %, trh akcií 10 %. Akcie výrobce nábytku má betu 1,2, protože nový nábytek lidé v recesi odkládají. Požadovaný výnos je 4 % + 1,2 × (10 % − 4 %) = **11,2 %**. Kdo by od ní čekal jen 9 %, bere na sebe větší výkyvy než trh za menší odměnu. Čísla jsou modelová.

## Metody vyhodnocení efektivnosti: statický pohled

Nepočítají s časovou hodnotou peněz. Jsou jednoduché, hodí se pro malé a krátkodobé projekty a první třídění.

- **průměrná výnosnost (ROI)** = průměrný roční zisk / investice. Zisk je peněžní tok snížený o odpisy;
- **prostá doba návratnosti** = investice / roční peněžní tok;
- **srovnání nákladů** a **srovnání zisku** variant;
- slabiny: ignorují čas a peněžní toky po době návratnosti.

## Metody vyhodnocení efektivnosti: dynamický pohled

Diskontují peněžní toky, proto jsou pro dlouhodobé investice rozhodující.

- **čistá současná hodnota (NPV)** = současná hodnota peněžních toků − investice. NPV > 0 znamená, že projekt vydělá víc než náklad kapitálu a zvýší hodnotu firmy.
- **vnitřní výnosové procento (IRR)**: diskontní sazba, při které je NPV = 0. Projekt se přijme, když IRR > WACC.
- **index ziskovosti (PI)** = současná hodnota toků / investice (přijmout při PI > 1). Hodí se k pořadí projektů při omezeném kapitálu.
- **diskontovaná doba návratnosti**: kdy kumulované diskontované toky pokryjí investici.

> **Výpočet: jedna frézka, šest odpovědí.** Investice 1 200 000 Kč, tok 350 000 Kč ročně po 5 let, odpisy 240 000 Kč, sazba 9 %.
>
> - **Průměrná výnosnost**: (350 000 − 240 000) / 1 200 000 = **9,2 %**.
> - **Prostá doba návratnosti**: 1 200 000 / 350 000 = **3,4 roku**.
> - **Diskontovaná doba návratnosti**: asi **4,3 roku**.
> - **NPV**: 350 000 × 3,890 − 1 200 000 = **+161 000 Kč**.
> - **IRR**: **14,1 %**, tedy víc než 9 %.
> - **Index ziskovosti**: 1 361 000 / 1 200 000 = **1,13**.
>
> Dynamické metody říkají ano. Statická návratnost 3,4 roku přitom vypadá lépe než skutečných 4,3 roku, protože zamlčí cenu čekání.

> **Výpočet: vyšší procento, méně peněz.** Tomáš vybírá jeden ze dvou jednoletých projektů při sazbě 9 %. Malý stojí 100 000 Kč a vrátí 130 000 Kč, IRR má 30 % a NPV 19 000 Kč. Velký stojí 1 mil. Kč a vrátí 1,2 mil. Kč, IRR má 20 % a NPV 101 000 Kč. Podle procenta vyhraje malý, firmě ale víc přinese velký. U projektů, které se navzájem vylučují, proto rozhoduje NPV.

![Profil NPV frézky](../../assets/grafy/PaF_29_npv.png)

*Popis grafu:* křivka ukazuje NPV frézky při různých diskontních sazbách. Při WACC 9 % je NPV +161 000 Kč. Křivka protíná nulu při 14,1 %, to je IRR. Pro každou sazbu pod IRR je projekt výhodný.

## Hodnocení finančních investic

Princip je stejný: výnos porovnaný s rizikem a časem.

- **dluhopis**: současná hodnota kupónů a jistiny; **výnos do splatnosti (YTM)** je obdoba IRR;
- **akcie**: dividendový výnos, kapitálový výnos, Gordonův model, ukazatel **P/E**;
- požadovaný výnos podle **CAPM**, riziko podle směrodatné odchylky a bety.

**Častá chyba:** hodnotit investici podle doby návratnosti nebo podle součtu nediskontovaných toků. Frézka má součet toků 1,75 mil. Kč, ale v dnešních penězích jen 1,36 mil. Kč, a rozhodující je až rozdíl současné hodnoty a investice (NPV). Druhá chyba je rozhodovat mezi vzájemně se vylučujícími projekty podle IRR. Vyšší IRR nemusí znamenat vyšší přírůstek hodnoty, rozhoduje vyšší NPV.

**Na co se komise může zeptat:**

- *Proč má koruna dnes větší hodnotu než za rok?* Dá se uložit a zhodnotit, inflace snižuje její kupní sílu a budoucí příjem je nejistý.
- *Co říká model CAPM?* Požadovaný výnos je bezriziková sazba plus beta krát tržní riziková prémie. Platí se jen za systematické riziko, nesystematické lze diverzifikovat.
- *Kdy investici přijmout podle NPV a IRR?* Když je NPV kladná a IRR vyšší než náklad kapitálu. Frézka má NPV +161 000 Kč a IRR 14,1 % proti WACC 9 %.

> **Závěr.** Investiční rozhodování o dlouhodobém majetku musí zohlednit čas i riziko. Budoucí toky se diskontují náklady kapitálu, riziko se analyzuje citlivostí, scénáři nebo simulací a požadovaný výnos se odvodí z CAPM podle systematického rizika. Statické metody slouží k rychlému třídění, rozhoduje dynamické hodnocení: projekt s kladnou NPV, IRR nad WACC a indexem ziskovosti nad 1 zvyšuje hodnotu firmy.

## Zdroje a odkazy

- Studijní opora Podnikové finance (PEUNI), kap. 8 Vliv času a výčet možných rizik a kap. 9 Metody vyhodnocení efektivnosti reálných i finančních investic.
- Tunel pod Lamanšským průlivem, náklady a odhady dopravy (přehled zdrojů): https://en.wikipedia.org/wiki/Channel_Tunnel
- Kislingerová, E. a kol. Manažerské finance. C. H. Beck, 2010; Polách, J. a kol. Reálné a finanční investice. C. H. Beck, 2012; Brealey, R., Myers, S., Allen, F. Principles of Corporate Finance. McGraw-Hill, 2020.

---

[← 28. otázka](28-rizeni-obezneho-majetku-zasoby-pohledavky-a-hotovost.md) · [Přehled](README.md) · [30. otázka →](30-ocenovani-podniku-a-majetku-metody-hodnota-a-cena-zakon-o.md)
