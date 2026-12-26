// Wortpaare für den Krümeldieb: ähnlich genug, dass man sich verraten kann
export const PAARE = `Apfel/Birne;Kaffee/Tee;Hund/Wolf;Pizza/Flammkuchen;Fahrrad/Motorrad;Schneemann/Weihnachtsmann;Gitarre/Geige;See/Meer;Brille/Lupe;Kissen/Decke;Pinguin/Möwe;Zug/Straßenbahn;Löffel/Gabel;Burg/Schloss;Regen/Schnee;Butter/Margarine;Arzt/Zahnarzt;Zoo/Zirkus;Banane/Gurke;Kino/Theater;Schal/Mütze;Handy/Fernbedienung;Honig/Marmelade;Hase/Meerschweinchen;Treppe/Leiter;Kerze/Lampe;Biene/Wespe;Sofa/Bett;Pfannkuchen/Waffel;Flugzeug/Hubschrauber;Badewanne/Schwimmbecken;Ente/Schwan;Kindergarten/Schule;Keks/Lebkuchen;Rucksack/Koffer;Tiger/Löwe;Wecker/Armbanduhr;Fußball/Handball;Schokolade/Bonbon;Zahnbürste/Haarbürste;Frosch/Kröte;Oper/Konzert;Gummistiefel/Wanderschuh;Postkarte/Brief;Camping/Hotel`.split(';').map(p => p.split('/'));
// Kuriose, aber wahre Dinge. Vor dem Strich steht die Frage, dahinter die Antwort (weitere Schreibweisen mit |)
export const KURIOS = `Welche Form hat der Kot von Wombats?=Würfel|Würfelform|viereckig|Quadrat
Womit radierte man Bleistift weg, bevor es Radiergummis gab?=Mit Brot|Brot|Brotkrumen
Welches Tier ist das Nationaltier von Schottland?=Das Einhorn|Einhorn
Welche Farbe hat die Haut von Eisbären unter dem Fell?=Schwarz
Womit schmecken Schmetterlinge?=Mit den Füßen|Füße|Beine|mit den Beinen
Wie hieß der Goldbär von Haribo ganz am Anfang?=Tanzbär
Wie lange dauerte der kürzeste Krieg der Geschichte ungefähr?=38 Minuten|40 Minuten|eine Dreiviertelstunde
Wovon hat eine Schnecke mehrere Tausend?=Zähne|Zähnchen
Welches Haustier darf man in der Schweiz nicht allein halten?=Meerschweinchen
Wie heißt eine Stadt in der Türkei, die sonst jeder aus Comics kennt?=Batman
Was dauert auf der Venus länger als ein Jahr?=Ein Tag|Tag
Welches Geräusch machen Geparden, statt zu brüllen?=Sie miauen|Miauen|Miau
Womit schoss eine Londoner Aufweckerin früher morgens an die Fenster?=Mit Erbsen|Erbsen|Erbse
Welches Lebensmittel wird praktisch nie schlecht?=Honig
Wie viele Augen hat eine Biene?=Fünf|5
Welche Farbe hat das Blut von Tintenfischen?=Blau
Was wird im Sommer bis zu 15 Zentimeter größer?=Der Eiffelturm|Eiffelturm
Welches Obst besteht zu etwa einem Viertel aus Luft?=Der Apfel|Apfel|Äpfel
Welchen Geschmack können Katzen nicht wahrnehmen?=Süß|Süßes
Welches Tier hat fast die gleichen Fingerabdrücke wie wir?=Der Koala|Koala|Koalabär
Welche Sportart wurde schon auf dem Mond gespielt?=Golf
Was war das Vorbild für die erste Frisbee?=Eine Kuchenform|Kuchenform|Kuchenblech|Backform
Wie viele Knochen hat ein Hai?=Keinen|Null|0|keine
Welches Tier hat drei Herzen?=Der Krake|Krake|Oktopus|Tintenfisch
Welche Farbe kann ein Stier gar nicht richtig sehen?=Rot
Welche Farbe hatten viele Möhren früher?=Lila|Violett
Was halten Seeotter beim Schlafen manchmal fest?=Die Pfote vom Nachbarn|Pfoten|Pfote|Händchen|Hände
Was legt der Ameisenigel, obwohl er ein Säugetier ist?=Eier|Ei
Wie nennt man auf Englisch einen Schwarm Krähen, wörtlich übersetzt?=Einen Mord|Mord
Welcher Vogel kann rückwärts fliegen?=Der Kolibri|Kolibri
Wovon werden Flamingos rosa?=Vom Essen|Essen|Krebse|Futter|Nahrung
Was ist botanisch gesehen eine Beere, obwohl es niemand glaubt?=Die Banane|Banane|Gurke|Kürbis
Wo sitzt bei einer Garnele das Herz?=Im Kopf|Kopf
Welches Land hat als einziges keine viereckige Flagge?=Nepal`.split('\n').map(z => { const i = z.indexOf('='); return { f: z.slice(0, i), a: z.slice(i + 1) }; });
export const GEDANKEN = `Etwas, das klebt;Ein Tier mit Streifen;Etwas, das man im Kühlschrank vergisst;Eine Eissorte;Etwas Rotes;Etwas, das man am Strand findet;Ein Geräusch am Morgen;Etwas, das nach Weihnachten riecht;Ein Belag für die Pizza;Etwas, das man ständig sucht;Ein Beruf mit Uniform;Etwas, das rund ist;Ein Märchen;Etwas, das man im Bad braucht;Ein Gemüse, das Kinder nicht mögen;Etwas, das fliegt;Eine Farbe für ein Auto;Etwas, das quietscht;Ein Hobby von Opas;Etwas, das man auf eine einsame Insel mitnimmt;Ein Tier auf dem Bauernhof;Etwas, das weh tut;Ein Getränk zum Frühstück;Etwas, das man verschenkt;Eine Stadt am Meer;Etwas, das im Sommer nervt;Ein Musikinstrument;Etwas, das man in die Hosentasche steckt;Ein Grund, zu spät zu kommen;Etwas mit Rädern;Ein Brettspiel;Etwas, das leuchtet;Ein Kuchen;Etwas, das man anzünden kann;Eine Sportart im Winter;Etwas, das man falten kann;Ein Tier im Zoo;Etwas Weiches;Ein Wort für Oma;Etwas, das immer leer ist;Ein Urlaubsland;Etwas, das man auf dem Dachboden findet;Eine Superkraft;Etwas aus Holz;Ein Fach in der Schule;Etwas, das knusprig ist;Ein Name für eine Katze;Etwas, das schmilzt`.split(';');
