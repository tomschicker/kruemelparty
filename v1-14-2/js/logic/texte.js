// Lösungen: erstes Wort wird angezeigt, weitere mit | zählen auch
export const WORDS = `Schneemann;Pizza;Rakete;Elefant;Regenschirm|Schirm;Fahrrad|Rad;Geburtstagstorte|Torte|Kuchen;Leuchtturm;Giraffe;Brille;Sandburg|Burg;Krokodil;Eisbär|Bär;Luftballon|Ballon;Zahnbürste;Spinne|Spinnennetz;Vulkan;Piratenschiff|Schiff;Schnecke;Regenbogen;Hubschrauber|Helikopter;Staubsauger;Ananas;Dinosaurier|Dino|Saurier;Gitarre;Kaktus;Weihnachtsbaum|Tannenbaum|Christbaum;Schmetterling;Bagger;Toilette|Klo|WC;Flugzeug|Flieger;Gespenst|Geist;Pinguin;Eiffelturm;Hamburger|Burger;Angel|Angler;Schere;Mond|Halbmond;Zelt;Wolke;Hase|Kaninchen|Osterhase;Feuerwehr|Feuerwehrauto;Schlüssel;Kerze;Schildkröte;Popcorn;Fußball|Ball;Achterbahn;Banane;Hexe;Drache|Drachen;Roboter;Telefon|Handy;Traktor|Trecker;Igel;Eule;Badewanne|Wanne;Gießkanne;Krone;Mäusefalle|Falle;Spaghetti|Nudeln;Trompete;Wassermelone|Melone;Zug|Eisenbahn|Lokomotive;Bienenstock|Biene;Fallschirm;Tintenfisch|Krake|Oktopus;Haifisch|Hai;Hängematte;Ampel;Windmühle|Mühle;Hammer;Einhorn;Socke|Strumpf;Rollschuh|Inliner;Nase;Ritter;Sofa|Couch;Lampe|Stehlampe;Trampolin;Schaukel;Rutsche;Schlitten;Skifahrer|Ski;Lagerfeuer|Feuer;Dusche;Wecker|Uhr;Kamel;Frosch;Brezel;Eis am Stiel|Eis;Kinderwagen;Müllauto|Müllwagen;Zauberer;Schatzkiste|Schatz|Truhe;Seifenblasen|Seifenblase;Rollstuhl;Briefkasten|Briefkaste;Kirschen|Kirsche;Ohrring;Pfannkuchen|Eierkuchen;Känguru;Fernseher|TV;Karussell;Papagei;Schnuller|Nuckel;Insel;Würfel;Toaster;Hexenhaus|Lebkuchenhaus|Pfefferkuchenhaus;Tausendfüßler;Bratwurst|Wurst;Gummistiefel|Stiefel;Schaf;Kopfhörer;Rasenmäher;Pfau;Astronaut|Raumfahrer;Erdbeere;Nikolaus|Weihnachtsmann;Riesenrad;Maulwurf;Zebra;Kochtopf|Topf;Nest|Vogelnest;Achterbahn;Angel;Ameise;Backofen|Ofen;Badewanne|Wanne;Bagger;Blumentopf;Briefkasten;Dinosaurier|Dino;Donut;Eule;Fahne|Flagge;Fallschirm;Fernglas;Flaschenpost;Gabel;Gitarre;Hammer;Hängematte;Hexe;Hubschrauber;Iglu;Insel;Kaktus;Kamel;Känguru;Karussell;Kerze;Kompass;Koffer;Krone;Lagerfeuer|Feuer;Leiter;Lupe;Meerjungfrau|Nixe;Mikrofon;Muschel;Nilpferd|Flusspferd;Palme;Papagei;Pinguin;Pirat;Popcorn;Qualle;Rutsche;Schere;Schildkröte;Schlitten;Schnecke;Skateboard;Sonnenblume;Stern;Tintenfisch|Krake|Oktopus;Trommel;Wal;Wasserfall;Windmühle|Mühle;Zelt;Zirkuszelt|Zirkus`.split(';').filter((w, i, L) => L.findIndex(o => o.split('|')[0] === w.split('|')[0]) === i);
export const FRAGEN = `Wer von uns sucht am ehesten die Brille, die auf der eigenen Nase sitzt?
Wer von uns isst heimlich das letzte Stück Kuchen?
Wer von uns würde eine Woche ohne Handy am besten überstehen?
Wer von uns kommt garantiert fünf Minuten zu spät?
Wer von uns kann am besten so tun, als hätte er zugehört?
Wer von uns würde einem fremden Hund einen Namen geben?
Wer von uns schläft beim Film als Erstes ein?
Wer von uns packt für ein Wochenende den größten Koffer?
Wer von uns würde im Urlaub ohne Karte losfahren?
Wer von uns lacht über die eigenen Witze am lautesten?
Wer von uns verliert den Schlüssel, während er ihn in der Hand hält?
Wer von uns hätte als Kind am ehesten Kekse aus der Dose stibitzt?
Wer von uns liest zuerst die Gebrauchsanweisung?
Wer von uns baut das Regal ganz ohne Anleitung auf?
Wer von uns würde bei einer Quizshow gewinnen?
Wer von uns singt unter der Dusche am schönsten?
Wer von uns hat immer Hunger?
Wer von uns findet jedes Schnäppchen?
Wer von uns würde einen Schatz finden und ihn aufteilen?
Wer von uns ist morgens am besten gelaunt?
Wer von uns ist morgens besser nicht anzusprechen?
Wer von uns hätte das ordentlichste Baumhaus?
Wer von uns könnte einen Monat nur von Nudeln leben?
Wer von uns redet mit Pflanzen?
Wer von uns kann das beste Geheimnis für sich behalten?
Wer von uns verrät das Geschenk schon vor dem Auspacken?
Wer von uns würde auf der einsamen Insel zuerst Feuer machen?
Wer von uns würde beim Verstecken zuletzt gefunden?
Wer von uns erzählt dieselbe Geschichte zum dritten Mal?
Wer von uns hat für jedes Problem ein Klebeband dabei?
Wer von uns wäre der beste Bürgermeister?
Wer von uns würde einen Bären freundlich grüßen?
Wer von uns tanzt zuerst, wenn Musik läuft?
Wer von uns mogelt am ehesten beim Kartenspielen?
Wer von uns kann am schlechtesten verlieren?
Wer von uns gibt dem Navi Widerworte?
Wer von uns hätte die meisten Haustiere, wenn es keine Regeln gäbe?
Wer von uns zieht zwei verschiedene Socken an und merkt es nicht?
Wer von uns trinkt den Kaffee oder Kakao immer kalt?
Wer von uns wäre der beste Detektiv?
Wer von uns kocht am mutigsten?
Wer von uns braucht im Bad am längsten?
Wer von uns hat die meisten Fenster am Computer offen?
Wer von uns würde im Zoo am liebsten übernachten?
Wer von uns sagt „nur noch eine Runde“ und spielt bis Mitternacht?
Wer von uns sammelt Dinge, die man bestimmt noch mal braucht?
Wer von uns kennt jeden Nachbarn mit Namen?
Wer von uns würde als Erstes zum Mond fliegen?
Wer von uns umarmt am besten?
Wer von uns schickt die längsten Nachrichten?
Wer von uns friert immer?
Wer von uns würde aus Versehen berühmt werden?
Wer von uns dekoriert schon im Oktober für Weihnachten?
Wer von uns kann am schnellsten einschlafen?
Wer von uns stellt die besten Fragen?
Wer von uns hätte als Superheld den lustigsten Umhang?
Wer von uns pfeift oder summt ständig vor sich hin?
Wer von uns findet den Weg auch im Dunkeln?
Wer von uns lässt überall Licht an?
Wer von uns rettet jede Party?
Wer von uns würde beim Verstecken am längsten nicht gefunden?
Wer von uns hätte als Kind am ehesten die Schule geschwänzt?
Wer von uns isst heimlich das letzte Stück Kuchen?
Wer von uns würde einen Marathon zumindest anfangen?
Wer von uns kann am schlechtesten ein Geheimnis behalten?
Wer von uns würde auf dem Mond Urlaub machen?
Wer von uns gibt Gegenständen Namen?
Wer von uns verläuft sich im eigenen Stadtteil?
Wer von uns hat die lauteste Lache?
Wer von uns wäre der beste Detektiv?
Wer von uns kauft im Baumarkt Dinge, die niemand braucht?
Wer von uns weint bei Filmen zuerst?
Wer von uns hätte gern einen Papagei?
Wer von uns kocht am mutigsten?
Wer von uns würde eine Nacht im Museum verbringen?
Wer von uns gewinnt jede Diskussion?
Wer von uns hat immer Taschentücher dabei?
Wer von uns sagt am häufigsten „nur noch fünf Minuten“?
Wer von uns wäre im Mittelalter ein guter Hofnarr gewesen?
Wer von uns tanzt, wenn niemand zuschaut?
Wer von uns liest Gebrauchsanleitungen bis zum Ende?
Wer von uns bleibt in jeder Lage ruhig?
Wer von uns hat die meisten offenen Tabs im Kopf?
Wer von uns findet garantiert einen Parkplatz?
Wer von uns würde einem Bären Honig anbieten?`.split('\n').filter((w, i, L) => L.indexOf(w) === i);
