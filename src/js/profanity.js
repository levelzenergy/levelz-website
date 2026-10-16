/* Rude-name check for the Kumo game high scores. Used in the browser
   (js/game.js, for an instant message) and on the server
   (netlify/functions/scores.mjs, the check that actually counts).

   Word list: based on the English "List of Dirty, Naughty, Obscene and
   Otherwise Bad Words" by Shutterstock and contributors, CC BY 4.0
   (github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words),
   cut to single words of up to 12 letters (names are 12 characters at most),
   with everyday gaming words taken out (hardcore, domination, snatch, escort…)
   and British slang added.

   How a name is checked: letters plus look-alike numbers only
   (0=O 1=I or L 3=E 4=A 5=S 7=T 8=B 9=G), and long runs of one letter
   shortened (FUUUCK). CONTAINS words are blocked anywhere in the name.
   WHOLE words are short ones that turn up inside ordinary words
   (cLASSic, eSSEX, gRAPE, BUTTon), so they are blocked only as the whole
   name or one word of it. SAFE words are let through.
   To block or allow another word, add it to the right list. */

const CONTAINS = `
  anilingus apeshit arsehole asshole assmunch autoerotic babeland babybatter babyjuice
  ballgag ballgravy ballkicking balllicking ballsack ballsucking bangbros bangbus bareback
  barelylegal barenaked bastard bastardo bastinado bdsm beaner beaners beastiality beaverlips
  bellend bestiality bigbreasts bigknockers bigtits bimbos bitch bitches blackcock
  blondeaction blowjob blowyourload bluewaffle blumpkin bollock bollocks bondage bootycall
  brownshowers bukkake bulldyke bulletvibe bullshit bunghole busty buttcheeks butthole
  cameltoe camgirl camslut camwhore cialis circlejerk clitoris cloverclamps clusterfuck
  cocksucker coprolagnia coprophilia cornhole creampie cumming cumshot cumshots cunnilingus
  cunt darkie daterape deepthroat dendrophilia dickhead dildo dingleberry dirtypillows
  dirtysanchez doggiestyle doggystyle dogstyle dolcett dominatrix dommes donkeypunch
  doubledong dpaction dryhump dumbass dvda eatmyass ecchi ejaculation erotic erotism faggot
  fatass fecal felch fellatio feltch femdom figging fingerbang fisting footfetish footjob
  frotting fuck fuckbuttons fuckin fucking fucktards fudgepacker futanari gangbang gaysex
  genitals giantcock girlontop girlscup goatcx goatse goddamn gokkun goldenshower goodpoop
  googirl goregasm grope groupsex gspot gypo handjob hentai hitler homoerotic honkey hotcarl
  humping incest intercourse jackass jackoff jailbait jerkoff jigaboo jiggaboo jiggerboo jizz
  juggs kinbaku kinkster kinky kkk knobbing knobhead lemonparty livesex lolita lovemaking
  makemecome masturbate masturbating masturbation menageatrois milf minge motherfucker
  moundofvenus mrhands muffdiver muffdiving nambla nawashi nazi neonazi nigga nigger nignog
  nimphomania nipple nipples nsfw nsfwimages nudity nutten nympho nymphomania octopussy
  omorashi oneguyonejar orgasm paedo paedophile panties panty pedobear pedophile pegging
  penis phonesex pieceofshit pikey pissing pisspig playboy polesmoker ponyplay poontang
  poopchute porn porno pornography pthc punany pussy queaf queef raghead ragingboner rectum
  retard rimjob rimming rosypalm sadism schlong scissoring sexcam sexual sexuality sexually
  sexy shavedbeaver shavedpussy shemale shibari shit shitblimp shitty shrimping slanteye
  slapper slut smartass snowballing sodomize sodomy spacker spastic splooge sploogemoose
  spooge spreadlegs strapon strappado stripclub styledoggy suicidegirls sultrywomen swastika
  swinger teabagging threesome throating thumbzilla tightwhite titties titty tongueina
  topless tosser towelhead tranny tribadism tubgirl tushy twat undressing upskirt urethraplay
  urophilia vagina venusmound viagra vibrator violetwand vorarephilia voyeur voyeurweb voyuer
  vulva wanker wetback wetdream whitepower whore worldsex wrappingmen yaoi yiffy zoophilia
`.trim().split(/\s+/);

const WHOLE = `
  anal anus ass asses arse bbw boner boob boobs butt clit cock cocks coon coons cum dick fag
  fanny guro horny kike knob mong negro nonce nude orgy paki pedo poof poon prick pubes quim
  rape raping rapist semen sex sexo shag shota skeet slag smut spaz spic spunk tit tits twink
  twinkie wank xxx
`.trim().split(/\s+/);

const SAFE = ['scunthorpe', 'penistone', 'snigger', 'shitake', 'shiitake', 'matsushita', 'thumping', 'trimming'];

const LEET = { 0: 'o', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g' };
/* two readings of the name: 1 as I, and 1 as L */
const readings = (name) => {
  const base = String(name || '').toLowerCase().replace(/[0345789]/g, (d) => LEET[d]);
  return [base.replace(/1/g, 'i'), base.replace(/1/g, 'l')];
};
/* shorten runs of one letter to at most `max` */
const runs = (s, max) => s.replace(/([a-z])\1+/g, (m, c) => c.repeat(Math.min(max, m.length)));
const hasDouble = (w) => /([a-z])\1/.test(w);

function wholeHit(t) {
  const t2 = runs(t, 2), t1 = runs(t, 1);
  return WHOLE.some((w) => t2 === w || t2 === w + 's' || (!hasDouble(w) && (t1 === w || t1 === w + 's')));
}

/** true when a high-score name should be refused */
export function isRude(name) {
  if (String(name || '').includes('1488')) return true;
  for (const r of readings(name)) {
    const words = r.split(/[^a-z]+/).filter(Boolean);
    let joined = words.join('');
    if (!joined) continue;
    if (wholeHit(joined) || words.some(wholeHit)) return true;
    for (const safe of SAFE) joined = joined.split(safe).join('-');
    const j2 = runs(joined, 2), j1 = runs(joined, 1);
    if (CONTAINS.some((w) => j2.includes(w) || (!hasDouble(w) && j1.includes(w)))) return true;
  }
  return false;
}
