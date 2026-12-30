# 20. Pohledávky a závazky, mzdy, vlastní a cizí zdroje

*Okruh: Podnikání a finance* · [Přehled otázek](README.md)

**Znění otázky:** Účtování o vztazích účetní jednotky – závazky a pohledávky. Postupy účtování závazků a pohledávek. Účtování pohledávek a závazků vůči zaměstnancům. Výpočet mzdy, účtování mezd. Postupy účtování o zdrojích účetní jednotky – vlastní zdroje (základní kapitál, kapitálové fondy, fondy ze zisku), cizí zdroje.

> **Shrnutí.** Pohledávka je právo účetní jednotky na budoucí plnění, obvykle peněžní, a patří do aktiv. Závazek je povinnost plnit a patří do pasiv mezi cizí zdroje. Krátkodobé pohledávky a závazky se účtují v účtové třídě 3: odběratelé (311) a dodavatelé (321), zálohy, zaměstnanci (331, 335), sociální a zdravotní pojištění (336), daně (341–345) a společníci. Pohledávka vzniká vydanou fakturou (311 / 601) a zaniká úhradou (221 / 311). Nedobytnou pohledávku kryje opravná položka nebo odpis. Mzda se počítá od hrubé mzdy. Zaměstnanci se z ní srazí sociální pojištění 7,1 %, zdravotní 4,5 % a záloha na daň 15 % po odečtení slev, zbytek je čistá mzda. Zaměstnavatel navíc platí 33,8 % pojistného jako svůj náklad. Účtuje se 521 / 331 (hrubá mzda), 331 / 336 a 331 / 342 (srážky), 524 / 336 (pojistné zaměstnavatele) a 331 / 221 (výplata). Vlastní zdroje v účtové třídě 4 tvoří základní kapitál, kapitálové fondy (ážio, příplatky), fondy ze zisku a výsledek hospodaření. Cizí zdroje jsou rezervy, závazky a bankovní úvěry.

*Osnova: pohledávky a závazky → postupy účtování → zaměstnanci a výpočet mzdy → účtování mezd → vlastní zdroje → cizí zdroje.*

Modelová Truhlárna Dub s.r.o. prodává stoly odběratelům, nakupuje od dodavatelů, má osm zaměstnanců, splácí úvěr a odvádí daně a pojistné. Z každého z těchto vztahů vzniká v účetnictví pohledávka, nebo závazek. Na druhé straně stojí zdroje: co do firmy vložil její majitel Tomáš Dub a co jí půjčili jiní. Kdo tyto vztahy nesleduje, snadno přehlédne zákazníka, který tři měsíce neplatí, nebo zapomene odvést pojistné a zaplatí penále. Kdo tedy firmě dluží, komu dluží ona a jak se to pozná z účtů?

## Účtování o vztazích účetní jednotky: závazky a pohledávky

**Pohledávka** je právo požadovat od jiného subjektu plnění, nejčastěji zaplacení faktury. **Závazek** je povinnost takové plnění poskytnout. Oba vznikají z minulých událostí a oceňují se **jmenovitou hodnotou**. Pohledávka nabytá za úplatu, například koupená od jiné firmy, se oceňuje pořizovací cenou. Položky v cizí měně se přepočtou kurzem ČNB a k rozvahovému dni přecení.

Členění:

- **podle splatnosti**: **krátkodobé** do jednoho roku (třída 3) a **dlouhodobé** nad jeden rok (dlouhodobé pohledávky ve třídě 0, dlouhodobé závazky a úvěry ve třídě 4);
- **podle subjektu**:
  - **obchodní vztahy**: 311 Odběratelé, 321 Dodavatelé, 314 Poskytnuté zálohy, 324 Přijaté zálohy;
  - **zaměstnanci**: 331 Zaměstnanci, 333 Ostatní závazky vůči zaměstnancům, 335 Pohledávky za zaměstnanci;
  - **instituce sociálního a zdravotního pojištění**: 336;
  - **stát**: 341 Daň z příjmů, 342 Ostatní přímé daně, 343 DPH, 345 Ostatní daně a poplatky;
  - **společníci a ostatní**: 353 Pohledávky za upsaný základní kapitál, 364 Závazky ke společníkům, 378 a 379 Jiné pohledávky a závazky.

> **Poznámka: odkud se berou čísla účtů.** Vyhláška předepisuje jen účtové třídy a skupiny, například skupinu 31 pro pohledávky z obchodních vztahů. Konkrétní účty, třeba 311 a 321, si firma volí ve svém účtovém rozvrhu. Většina firem používá stejná čísla, protože je tak znají účetní, programy i učebnice.

## Postupy účtování závazků a pohledávek

| Operace Truhlárny | MD | D | Kč |
|---|---|---|---|
| Vydaná faktura za stoly, bez DPH a DPH | 311 | 601 / 343 | 100 000 / 21 000 |
| Úhrada od odběratele na účet | 221 | 311 | 121 000 |
| Přijatá faktura za opravu vozu, bez DPH a DPH | 518 / 343 | 321 | 30 000 / 6 300 |
| Úhrada dodavateli | 321 | 221 | 36 300 |
| Přijatá záloha od zákazníka a její zúčtování po vyfakturování | 221, pak 324 | 324, pak 311 | 50 000 |
| Kurzová ztráta, nebo zisk u faktury v eurech | 563 / 311 | 311 / 663 | podle kurzu |
| Odpis nedobytné pohledávky | 546 | 311 | 15 000 |

→ Stejný vzorec platí pro všechny obchodní vztahy. Pohledávka nebo závazek vzniká dokladem, zaniká úhradou nebo zápočtem a cizí měna přináší kurzové rozdíly.

Pro rizikové pohledávky se tvoří **opravné položky** (559 / 391). Pohledávka v účetnictví zůstává, jen se v rozvaze ukáže v nižší hodnotě. Zákonné opravné položky podle zákona o rezervách snižují i základ daně.

> **Příklad: zákazník, který neplatí.** Odběratel dluží Truhlárně 121 000 Kč a 90 dní po splatnosti stále nezaplatil. Zákonný úrok z prodlení je repo sazba ČNB plus 8 procentních bodů, při sazbě 4 % tedy 12 % ročně: 121 000 × 0,12 × 90 / 365 = 3 580 Kč. Tomáš si k tomu může účtovat 1 200 Kč za náklady na vymáhání. Pokud dluh zůstane nezaplacený 18 měsíců po splatnosti, smí firma vytvořit daňovou opravnou položku do 50 % jeho hodnoty, po 30 měsících do 100 %. Tržbu přitom zdanila už v roce, kdy fakturu vystavila.

## Účtování pohledávek a závazků vůči zaměstnancům, výpočet mzdy

Mzda je nejčastější vztah se zaměstnanci (otázka [9](09-podnikatelsky-plan-dokumentace-maleho-podniku-dane-a.md)). Vedle ní vznikají zálohy na pracovní cesty (335 / 211, vyúčtování 512 / 335), půjčky zaměstnancům nebo náhrada škody, třeba za manko (335 / 648).

**Výpočet mzdy:**

1. **Hrubá mzda**: základní mzda a příplatky (přesčas nejméně 25 %, noc a víkend nejméně 10 %), odměny a náhrady mzdy (dovolená, 4. až 14. den nemoci).
2. **Pojistné zaměstnance** z hrubé mzdy: **sociální 7,1 %** (důchodové 6,5 % a nemocenské 0,6 %) a **zdravotní 4,5 %**.
3. **Záloha na daň**: **15 %** z hrubé mzdy zaokrouhlené na celé stokoruny nahoru. Část nad trojnásobek průměrné mzdy měsíčně (v roce 2027 nad 154 989 Kč, tedy 1/12 ročního limitu 1 859 868 Kč) se daní 23 %. Odečte se **sleva na poplatníka 2 570 Kč**, další slevy a **daňové zvýhodnění na děti**, pokud zaměstnanec podepsal prohlášení k dani.
4. **Čistá mzda** = hrubá mzda − pojistné zaměstnance − záloha na daň. Po případných dalších srážkách (exekuce, spoření) zbude částka k výplatě.
5. **Pojistné zaměstnavatele** se ze mzdy nesráží, platí se navíc: **sociální 24,8 %** a **zdravotní 9 %**.

| Truhlář Martin, hrubá mzda 40 000 Kč | Kč |
|---|---|
| Sociální pojištění zaměstnance 7,1 % | 2 840 |
| Zdravotní pojištění zaměstnance 4,5 % | 1 800 |
| Záloha na daň 15 % = 6 000 − sleva 2 570 | 3 430 |
| **Čistá mzda** | **31 930** |
| Pojistné zaměstnavatele 24,8 % + 9 % | 13 520 |
| **Celkové mzdové náklady firmy** | **53 520** |

> **Výpočet: co z tabulky plyne pro Martina a pro Tomáše.** Martin má ve smlouvě 40 000 Kč, na účet mu přijde 31 930 Kč a Tomáše stojí 53 520 Kč. Rozdíl 21 590 Kč odvede firma státu a zdravotní pojišťovně. Kdyby Martin uplatnil daňové zvýhodnění na jedno dítě, záloha na daň by klesla o 1 267 Kč a dostal by 33 197 Kč. Náklad firmy by se nezměnil.

![Od hrubé mzdy k čisté mzdě a celkovým nákladům](../../assets/grafy/PaF_20_mzda.png)

*Popis grafu:* sloupec hrubé mzdy se zmenšuje o pojistné zaměstnance a zálohu na daň až na čistou mzdu. Vpravo k hrubé mzdě přibývá pojistné zaměstnavatele a vzniknou celkové náklady firmy. Zlatá část je to, co zaměstnanec skutečně dostane.

## Účtování mezd

| Operace | MD | D | Kč |
|---|---|---|---|
| Hrubé mzdy za měsíc | 521 | 331 | 40 000 |
| Sociální a zdravotní pojištění zaměstnance | 331 | 336 | 4 640 |
| Záloha na daň z příjmů | 331 | 342 | 3 430 |
| Pojistné placené zaměstnavatelem | 524 | 336 | 13 520 |
| Výplata čisté mzdy na účet | 331 | 221 | 31 930 |
| Odvod pojistného (do 20. dne následujícího měsíce) | 336 | 221 | 18 160 |
| Odvod zálohy na daň | 342 | 221 | 3 430 |

Z tabulky plyne, že účet 331 se vyrovná na nulu, jakmile se srazí odvody a vyplatí čistá mzda. Do nákladů jdou jen dvě položky: hrubé mzdy (521) a pojistné zaměstnavatele (524).

> **Z praxe: mzdy v huti Liberty Ostrava, 2024.** Huť na jaře přestala vyplácet mzdy a soud ji pak poslal do úpadku. O náhradu požádalo úřad práce přes 4 800 lidí a stát jim vyplatil 601 milionů korun, které chce po firmě zpět. Dluh tím nezmizel, jen má firma místo zaměstnanců jiného věřitele. Stejná je i logika účtu 331: závazek zanikne až zaplacením, ne tím, že na něj firma nemá peníze.

## Postupy účtování o zdrojích: vlastní zdroje

Vlastní zdroje (vlastní kapitál) jsou majetek financovaný vlastníky: vklady a zisk, který ve firmě zůstal. Účtují se v **účtové třídě 4**:

- **Základní kapitál** (411): souhrn vkladů společníků zapsaný v obchodním rejstříku. Minimum je u s.r.o. 1 Kč, u a.s. 2 mil. Kč nebo 80 000 EUR. Upsaný a dosud nesplacený vklad je pohledávka 353 / 411.
- **Kapitálové fondy**: **ážio** (412, rozdíl mezi emisním kurzem a jmenovitou hodnotou akcií), **ostatní kapitálové fondy** (413, příplatky společníků mimo základní kapitál, dary) a **oceňovací rozdíly** (414).
- **Fondy ze zisku** (421 Rezervní fond, 423 Statutární a ostatní fondy): tvoří se ze zisku po zdanění podle společenské smlouvy. Povinný rezervní fond u s.r.o. a a.s. zrušil zákon o obchodních korporacích v roce 2014.
- **Výsledek hospodaření**: **minulých let** (428 nerozdělený zisk, 429 neuhrazená ztráta), **ve schvalovacím řízení** (431) a **běžného účetního období**.

O rozdělení zisku rozhoduje valná hromada a účtuje se z účtu 431.

> **Příklad: Tomáš rozděluje zisk 418 200 Kč.**
>
> - Sobě vyplatí podíl na zisku 150 000 Kč: 431 / 364. Firma z něj srazí daň 15 %, tedy 22 500 Kč (364 / 342), a na účet mu pošle 127 500 Kč (364 / 221).
> - Do sociálního fondu dá 20 000 Kč: 431 / 423.
> - Zbylých 248 200 Kč nechá ve firmě jako nerozdělený zisk: 431 / 428. O tuto částku budou vlastní zdroje trvale vyšší.

## Cizí zdroje

Cizí zdroje jsou dluhy, které musí firma vrátit, často i s úrokem (otázka [26](26-financni-zdroje-podniku.md)):

- **Rezervy** (45x): závazky s nejistou výší nebo dobou plnění, například na opravy majetku, záruky nebo soudní spory. Zákonné rezervy jsou daňově uznatelné.
- **Dlouhodobé závazky** (47x): emitované dluhopisy, dlouhodobé přijaté zálohy, odložený daňový závazek.
- **Krátkodobé závazky** (třída 3): dodavatelé, zaměstnanci, pojistné, daně, společníci.
- **Bankovní úvěry**: dlouhodobé (461) a krátkodobé (231). Čerpání 221 / 461, splátka jistiny 461 / 221, úrok je náklad 562 / 221.

U Truhlárny jsou cizí zdroje 2,28 mil. Kč: úvěr 1,5 mil. Kč a krátkodobé závazky 0,78 mil. Kč.

> **Poznámka: tři podobná slova.** **Rezerva** je cizí zdroj, firma s ní počítá na budoucí výdaj. **Rezervní fond** je vlastní zdroj vytvořený ze zisku. **Opravná položka** není zdroj, jen dočasně snižuje hodnotu majetku na straně aktiv.

**Častá chyba:** tvrdit, že se pojistné zaměstnavatele strhává zaměstnanci ze mzdy. Zaměstnanci se srazí jen jeho 11,6 % pojistného a záloha na daň, pojistné zaměstnavatele 33,8 % je náklad firmy navíc (účet 524). Druhá chyba je řadit krátkodobý úvěr nebo rezervy mezi vlastní zdroje. Patří mezi cizí zdroje, protože je firma bude jednou platit.

**Na co se komise může zeptat:**

- *Jak se počítá čistá mzda?* Od hrubé mzdy se odečte sociální pojištění 7,1 %, zdravotní 4,5 % a záloha na daň 15 % po slevách. Ze 40 000 Kč zbude 31 930 Kč.
- *Které účty jdou při mzdách do nákladů?* Jen hrubé mzdy na účtu 521 a pojistné zaměstnavatele na účtu 524. Účty 331, 336 a 342 jsou vztahy k zaměstnanci, pojišťovnám a finančnímu úřadu.
- *Z čeho se skládá vlastní kapitál?* Ze základního kapitálu, kapitálových fondů, fondů ze zisku a výsledku hospodaření minulých let a běžného období.

> **Závěr.** Za každým číslem účtu ve třídě 3 stojí někdo konkrétní: zákazník, dodavatel, truhlář, pojišťovna nebo stát. Mzda to ukazuje nejlépe, protože z jedné částky ve smlouvě vznikne závazek ke třem stranám. Třída 4 pak odpovídá na otázku, čí peníze ve firmě pracují. Vlastní zdroje v ní zůstávají, cizí se musí vrátit.

## Zdroje a odkazy

- Studijní opora Finanční účetnictví (PEUNI), kap. 6 Účtování o vztazích účetní jednotky, kap. 7 Účtování pohledávek a závazků vůči zaměstnancům, kap. 8 Vlastní zdroje.
- Zákon č. 586/1992 Sb., o daních z příjmů (§ 6 a § 38h, záloha na daň, sleva na poplatníka); zákon č. 589/1992 Sb. (pojistné na sociální zabezpečení) a č. 592/1992 Sb. (pojistné na zdravotní pojištění).
- Finanční správa: daň z příjmů fyzických osob: https://financnisprava.gov.cz/cs/dane/dane/dan-z-prijmu/fyzicke-osoby
- Zákon č. 90/2012 Sb., o obchodních korporacích (základní kapitál, rozdělení zisku): https://www.zakonyprolidi.cz/cs/2012-90
- Zákon č. 593/1992 Sb., o rezervách, § 8a (opravné položky k pohledávkám): https://www.zakonyprolidi.cz/cs/1992-593
- Nařízení vlády č. 351/2013 Sb. (úrok z prodlení, náklady na vymáhání): https://www.zakonyprolidi.cz/cs/2013-351
- Seznam Zprávy: náhrady mezd zaměstnancům Liberty Ostrava (4. 9. 2025): https://www.seznamzpravy.cz/clanek/domaci-zivot-v-cesku-stat-chce-zpet-stovky-milionu-ktere-vyplatil-zamestnancum-liberty-ostrava-285075

---

[← 19. otázka](19-obezny-majetek-zasoby-a-kratkodoby-financni-majetek.md) · [Přehled](README.md) · [21. otázka →](21-ucetni-uzaverka-financni-vykazy-a-dan-z-prijmu-pravnickych.md)
