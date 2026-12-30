# 28. Řízení oběžného majetku: zásoby, pohledávky a hotovost

*Okruh: Podnikání a finance* · [Přehled otázek](README.md)

**Znění otázky:** Řízení oběžného majetku v podniku. Řízení zásob (základní metody v prostřední jistoty, závislé a nezávislé spotřeby), řízení pohledávek (výpočty skont, úvěrování bankovní a obchodní, zajišťování). Řízení hotovosti (metody stanovení minima a maxima zůstatků hotovosti).

> **Shrnutí.** Oběžný majetek se v podniku obrací do jednoho roku: peníze se mění v zásoby, zásoby ve výrobky, výrobky v pohledávky a pohledávky zpět v peníze. Řízení oběžného majetku hledá rovnováhu mezi likviditou a rentabilitou: majetku má být dost, aby provoz nestál, ale ne tolik, aby v něm zbytečně ležely peníze. U zásob se v podmínkách jistoty počítá optimální velikost objednávky (EOQ), která minimalizuje součet objednacích a skladovacích nákladů. Zásoby se závislou spotřebou se plánují z výrobního programu (MRP, JIT), zásoby s nezávislou spotřebou z odhadu poptávky a objednacích systémů s pojistnou zásobou. U pohledávek jde o úvěrovou politiku, skonto, financování (obchodní a bankovní úvěr, faktoring) a zajištění. U hotovosti se stanoví minimum a maximum zůstatku, prakticky z plánu peněžních toků, modelově Baumolovým a Millerovým–Orrovým modelem.

*Osnova: podstata řízení oběžného majetku → řízení zásob (jistota, závislá a nezávislá spotřeba) → řízení pohledávek (skonto, úvěrování, zajištění) → řízení hotovosti (minimum a maximum).*

Modelová Truhlárna Dub s.r.o. má oběžný majetek 1,4 mil. Kč: zásoby 0,6 mil., pohledávky 0,5 mil. a peníze 0,3 mil. Obratový cyklus peněz je 19 dní (otázka [27](27-optimalizace-majetkove-a-financni-struktury-podniku.md)). Majitel Tomáš každý týden rozhoduje o drobnostech: kolik dřeva objednat, komu dát splatnost 30 dní a komu jen zálohu, jestli zaplatit dodavateli hned se slevou, nebo až za měsíc. Dohromady určí, jestli bude mít v pátek na výplaty. Dá se to spočítat, nebo musí spoléhat na cit?

## Podstata řízení oběžného majetku

Oběžný majetek tvoří **zásoby**, **pohledávky**, **krátkodobý finanční majetek** a **peníze**. Prochází **obratovým cyklem**: peníze → zásoby → nedokončená výroba → výrobky → pohledávky → peníze.

- **cíl**: provoz musí běžet plynule a firma musí být schopná platit, ale každá koruna vázaná v oběžném majetku stojí úrok nebo ušlý výnos;
- **příliš mnoho** oběžného majetku: vysoké náklady na skladování a financování, nižší rentabilita;
- **příliš málo**: výpadky výroby, ztracené zakázky, platební neschopnost;
- → řídí se každá složka zvlášť a zároveň celý cyklus (zkrátit dobu obratu zásob a pohledávek, využít splatnost závazků).

## Řízení zásob: metody v podmínkách jistoty, závislá a nezávislá spotřeba

Zásoby chrání plynulost výroby a prodeje. Řízení odpovídá na dvě otázky: **kolik objednat** a **kdy objednat**.

**Náklady spojené se zásobami**:

- **objednací (pořizovací) náklady**: administrativa, doprava, přejímka; na jednu objednávku jsou pevné, takže s větší objednávkou klesají;
- **skladovací (udržovací) náklady**: sklad, pojištění, ztráty, kapitál vázaný v zásobě; rostou s průměrnou zásobou;
- **náklady z nedostatku zásob**: prostoje, ztracený prodej, pokuty.

**Metody v podmínkách jistoty** (spotřeba, cena a dodací lhůta jsou známé):

- **model optimální velikosti objednávky (EOQ, Harris–Wilson)**: $Q^{*} = \sqrt{\frac{2 \times D \times N_{o}}{N_{s}}}$, kde D je roční spotřeba, N<sub>o</sub> náklady na jednu objednávku a N<sub>s</sub> roční skladovací náklady na kus;
- varianty: model s **postupnou dodávkou** (vlastní výroba) a model s **množstevními slevami**;
- **bod znovuobjednávky** = denní spotřeba × dodací lhůta (+ pojistná zásoba).

> **Výpočet: kolik dřeva objednat najednou.** Truhlárna spotřebuje ročně 60 m³ dubových fošen (240 stolů po 0,25 m³) za 36 000 Kč/m³. Jedna objednávka stojí 3 000 Kč, skladování 20 % ceny, tedy 7 200 Kč za m³ a rok.
>
> - Q* = √(2 × 60 × 3 000 / 7 200) ≈ **7 m³**, tedy 8 až 9 objednávek ročně.
> - Náklady na zásobu jsou při 7 m³ asi **50 900 Kč** ročně, při 15 m³ 66 000 Kč a při 3 m³ 70 800 Kč.
> - Dřevo jede 10 pracovních dní a dílna denně spotřebuje 0,25 m³. S pojistnou zásobou 1,25 m³ Tomáš objedná, když ve skladu zbývá **3,75 m³**.
>
> Plný kamion za výhodnou dopravu by tak firmu ve výsledku stál víc než menší objednávky.

![Optimální velikost objednávky](../../assets/grafy/PaF_28_eoq.png)

*Popis grafu:* objednací náklady s velikostí objednávky klesají (méně objednávek), skladovací rostou (větší průměrná zásoba). Celkové náklady mají minimum v bodě, kde se obě složky vyrovnají, u Truhlárny asi při 7 m³.

**Zásoby se závislou spotřebou**: spotřeba se odvozuje od výrobního plánu (materiál, díly, polotovary).

- **MRP** (plánování materiálových potřeb): z plánu výroby a kusovníku se spočítá, kolik dílů a kdy je potřeba;
- **JIT** (*just in time*) a **kanban**: dodávka přijde přesně ve chvíli potřeby, zásoby se blíží nule; vyžaduje spolehlivé dodavatele.

> **Z praxe: Toyota a ventil, který došel.** V únoru 1997 vyhořel závod firmy Aisin, která Toyotě dodávala téměř všechny ventily do brzdových soustav. Zásoba stačila podle různých zdrojů na hodiny až několik dní, a montážní linky se proto zastavily. Dodavatelé společně rozjeli náhradní výrobu a Toyota se po několika dnech vrátila k provozu. Nízké zásoby šetří peníze každý den. Jednou za čas za ně firma zaplatí najednou.

**Zásoby s nezávislou spotřebou**: spotřebu určuje trh (zboží, náhradní díly, kancelářské potřeby), proto se odhaduje statisticky.

- **systém s pevným objednacím množstvím (Q-systém)**: při poklesu na bod znovuobjednávky se objedná stále stejné množství;
- **systém s pevnou periodou (P-systém)**: objednává se v pravidelných intervalech doplnění do cílové výše;
- **pojistná zásoba** kryje výkyvy spotřeby a dodací lhůty;
- **ABC analýza**: skupina A (asi 20 % položek, 80 % hodnoty) se řídí nejpečlivěji, C jen rámcově.

## Řízení pohledávek: skonto, úvěrování, zajišťování

Pohledávky vznikají, protože firma prodává na fakturu. Obchodní úvěr pomáhá prodeji, ale váže peníze a nese riziko, že odběratel nezaplatí.

**Úvěrová politika**:

- **prověření bonity** odběratele (rejstříky, insolvenční rejstřík, platební historie, ratingové databáze);
- **úvěrový limit** a **splatnost** podle bonity a oborových zvyklostí;
- **sledování stáří pohledávek** (do splatnosti, 1–30, 31–90 dní po splatnosti…) a **vymáhání** (upomínka, telefon, inkasní agentura, soud, rozhodčí řízení).

**Skonto** je sleva za zaplacení před splatností. Firma jím zrychlí inkaso, odběratel ušetří.

- zápis „2/10, netto 30“: sleva 2 % při platbě do 10 dní, jinak plná částka do 30 dní;
- **výpočet skonta**: náklad nevyužitého skonta (roční) $= \frac{s}{1 - s} \times \frac{360}{\text{splatnost} - \text{skontní lhůta}}$;
- 2/10, netto 30 → 0,02 / 0,98 × 360 / 20 ≈ **36,7 % ročně**.

> **Výpočet: půjčit si, aby zaplatil dřív.** Dodavatel dřeva pošle fakturu na 100 000 Kč s podmínkou 2/10, netto 30. Tomáš peníze nemá, ale může čerpat kontokorent za 8 % ročně. Když zaplatí desátý den, ušetří 2 000 Kč a za 20 dní půjčky dá bance 98 000 × 0,08 × 20 / 360 = 436 Kč. Zůstane mu 1 564 Kč. Čekat do třicátého dne by se vyplatilo jen tehdy, kdyby úvěr stál víc než 36,7 % ročně.

**Úvěrování**:

- **obchodní (dodavatelský) úvěr**: dodavatel odloží platbu; zdánlivě zdarma, ale cenou je ušlé skonto;
- **bankovní úvěr** k financování pohledávek: kontokorent, revolvingový úvěr, **eskont směnek**, úvěr se zástavou pohledávek;
- **faktoring a forfaiting**: prodej pohledávek (otázka [26](26-financni-zdroje-podniku.md)).

**Zajištění pohledávek**:

- **osobní**: ručení, bankovní záruka, směnečné ručení (aval), pojištění pohledávek (u exportu EGAP);
- **věcné**: zástavní právo, zajišťovací převod práva, zádržné právo, **výhrada vlastnictví** (zboží patří prodávajícímu do zaplacení);
- **další**: zálohy, **dokumentární akreditiv** a **inkaso** v zahraničním obchodu, smluvní pokuta, uznání dluhu, zajišťovací směnka.

> **Příklad: komu dát měsíc na zaplacení.** Architektka, která odebírá řadu let a platí včas, dostane splatnost 30 dní bez zálohy. Nová restaurace si objedná stoly za 300 000 Kč a v rejstříku je teprve tři měsíce. Tomáš po ní chce polovinu předem a v kupní smlouvě výhradu vlastnictví. Kdyby restaurace zkrachovala, stoly budou pořád jeho. Bez výhrady by se jen přihlásil mezi věřitele a čekal, kolik zbude.

## Řízení hotovosti: minimum a maximum zůstatků

Firma drží hotovost ze tří důvodů (Keynes): **transakční** (běžné platby), **opatrnostní** (rezerva na nečekané výdaje) a **spekulační** (využití příležitosti). Hotovost nevynáší, a proto se stanoví **minimum** (aby firma vždy zaplatila) a **maximum** (nad ním peníze uložit nebo splatit dluh).

**Praktické metody**:

- **plán peněžních toků** (cash flow rozpočet) na týdny a měsíce: ukáže, kdy hrozí schodek;
- minimum jako **pevná částka**, **počet dní výdajů** nebo **procento z obratu** či z nákladů;
- **cash pooling** ve skupině firem (otázka [25](25-financni-system-financni-trhy-a-derivaty-v-podnikove-praxi.md)).

**Baumolův model** (obdoba EOQ pro peníze): firma převádí peníze z výnosných aktiv na účet po dávkách.

- optimální výše převodu $C^{*} = \sqrt{\frac{2 \times T \times F}{i}}$, kde T je roční potřeba peněz, F náklad jednoho převodu, i úroková sazba;
- model předpokládá rovnoměrné výdaje, proto se hodí jen pro firmy s pravidelnými platbami.

**Millerův–Orrův model** (nepravidelné toky): hotovost se nechá volně kolísat mezi **dolní mezí L** a **horní mezí H**.

- při dosažení H se přebytek uloží a zůstatek klesne na **cílovou hodnotu Z**, při dosažení L se peníze doplní na Z;
- rozpětí S = 3 × (3/4 × F × σ<sup>2</sup> / i)<sup>1/3</sup>, Z = L + S / 3, H = L + S, kde σ<sup>2</sup> je rozptyl denních toků a i denní úroková sazba.

> **Výpočet: kdy s penězi hýbat a kdy je nechat.** Parametry jsou modelové. Tomáš ročně zaplatí 3,6 mil. Kč, jeden převod ze spořicího účtu stojí 300 Kč času a poplatků a úrok je 4 %.
>
> - **Baumol**: C* = √(2 × 3 600 000 × 300 / 0,04) ≈ **232 000 Kč**, asi 15 převodů ročně.
> - **Miller a Orr**: při minimu 100 000 Kč a denním výkyvu 20 000 Kč vyjde cíl **193 000 Kč** a horní mez **380 000 Kč**.
>
> Dokud je na účtu mezi 100 000 a 380 000 Kč, Tomáš nic nedělá. Nad horní mezí odloží 187 000 Kč na spořicí účet.

**Častá chyba:** brát dodavatelský úvěr jako bezplatný zdroj. Když dodavatel nabízí skonto, je nevyužité skonto jedním z nejdražších zdrojů financování, při 2/10, netto 30 asi 37 % ročně. Druhá chyba je zaměnit metody pro jistotu a pro závislou spotřebu. EOQ se hodí pro rovnoměrnou známou spotřebu, MRP a JIT pro díly odvozené z výrobního plánu.

**Na co se komise může zeptat:**

- *Co minimalizuje model EOQ?* Součet objednacích nákladů, které s větší objednávkou klesají, a skladovacích, které rostou. Optimum je tam, kde se obě složky vyrovnají.
- *Kolik stojí nevyužité skonto 2/10, netto 30?* Asi 36,7 % ročně, protože za odklad platby o 20 dní firma přijde o 2 % ceny. Proto se vyplatí zaplatit dřív i z kontokorentu.
- *Jak funguje Millerův a Orrův model?* Hotovost volně kolísá mezi dolní a horní mezí. Na horní mezi se přebytek uloží, na dolní se peníze doplní, v obou případech na cílový zůstatek.

> **Závěr.** Řízení oběžného majetku vyvažuje likviditu a rentabilitu v celém obratovém cyklu. Zásoby se v podmínkách jistoty optimalizují modelem EOQ, při závislé spotřebě se plánují z výroby (MRP, JIT), při nezávislé objednacími systémy s pojistnou zásobou. Pohledávky se řídí úvěrovou politikou, skontem, financováním a zajištěním. Hotovost se drží mezi minimem a maximem podle plánu peněžních toků nebo podle Baumolova a Millerova–Orrova modelu.

## Zdroje a odkazy

- Studijní opora Podnikové finance (PEUNI), kap. 5 Řízení pohledávek, 6 Řízení zásob, 7 Řízení hotovosti.
- Kislingerová, E. a kol. Manažerské finance. C. H. Beck, 2010; Valach, J. a kol. Finanční řízení podniku. Ekopress, 1999; Brealey, R., Myers, S., Allen, F. Principles of Corporate Finance. McGraw-Hill, 2020.
- Požár v závodě Aisin (1997): MIT Sloan Management Review: https://sloanreview.mit.edu/article/the-toyota-group-and-the-aisin-fire; přehled zdrojů: https://en.wikipedia.org/wiki/1997_Aisin_fire
- Zákon č. 89/2012 Sb., občanský zákoník (zajištění dluhu, § 2010 a násl.): https://www.zakonyprolidi.cz/cs/2012-89

---

[← 27. otázka](27-optimalizace-majetkove-a-financni-struktury-podniku.md) · [Přehled](README.md) · [29. otázka →](29-investicni-rozhodovani-casova-hodnota-penez-riziko-a.md)
