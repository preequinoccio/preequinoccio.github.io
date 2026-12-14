/* Notas de postulación 2027 — buscador sencillo por carrera.
   Estimación propia del Preuniversitario Equinoccio con datos públicos a diciembre de 2026. */
(function () {
"use strict";
var U = [
{id:"uce",short:"UCE",name:"Universidad Central del Ecuador",kind:"cohort",
 cLabel:"Cohorte oficial UCE, 2.º periodo 2025",dLabel:"Referencia externa 2026",
 base:"Puntaje de cohorte oficial de la UCE + referencia externa",year:"2025 y 2026",gen:"Media-alta",
 note:"La UCE publica el puntaje de cohorte de cada carrera: el mínimo de quienes ya tienen un cupo aceptado. Es el dato más cercano a un corte real de toda esta página. Las filas en confianza Baja son las que tienen una diferencia de más de 80 puntos entre las dos fuentes.",
 rows:[
"Matemática — Presencial|565|1000","Sistemas de Información — Presencial|808|974","Medicina — Presencial|936|940",
"Pedagogía de los Idiomas (Español-Francés-Inglés) — Presencial|853|936","Pedagogía de los Idiomas (Inglés) — Presencial|834|936",
"Obstetricia — Presencial|936|922","Odontología — Presencial|934|935","Atención Prehospitalaria — Presencial|935|871",
"Imagenología y Radiología — Presencial|933|880","Enfermería — Presencial|931|894","Fisioterapia — Presencial|931|901",
"Psicología Clínica — Presencial|931|904","Laboratorio Clínico — Presencial|930|873","Fonoaudiología — Presencial|916|859",
"Medicina Veterinaria — Presencial|903|916","Terapia Ocupacional — Presencial|914|861","Psicología Educativa — Presencial|910|",
"Derecho — Presencial|881|852","Arquitectura — Presencial|852|871","Ingeniería Ambiental — Presencial|755|869",
"Ingeniería Civil — Presencial|799|861","Pedagogía de la Actividad Física y Deporte — Presencial|858|828",
"Educación Básica — En línea|855|","Entrenamiento Deportivo — Presencial|855|","Psicopedagogía — Presencial|855|818",
"Educación Inicial — Presencial|854|831","Ciencias Políticas — Presencial|852|824","Finanzas — Presencial|783|851",
"Ingeniería Química — Presencial|812|849","Biología — Presencial|848|815","Educación Inicial — En línea|840|",
"Educación Básica — Presencial|839|806","Administración de Empresas — Presencial|817|837","Economía — Presencial|790|837",
"Contabilidad y Auditoría — Presencial|773|833","Turismo — Presencial|741|833","Bioquímica y Farmacia — Presencial|831|794",
"Trabajo Social — Presencial|831|825","Química — Presencial|638|830","Pedagogía de la Lengua y la Literatura — Presencial|821|801",
"Administración Pública — Presencial|737|815","Agronomía — Presencial|815|769","Diseño Industrial — Presencial|814|750",
"Sociología — Presencial|796|811","Pedagogía de la Historia y las Ciencias Sociales — Presencial|790|803",
"Computación — Presencial|801|780","Mecánica — Presencial|801|","Comunicación — Presencial|780|800",
"Educación Básica — Semipresencial|798|","Petróleos — Presencial|797|753","Educación Inicial — Semipresencial|796|",
"Comunicación — En línea|794|","Estadística — Presencial|628|786","Artes Plásticas — Presencial|554|782",
"Minas — Presencial|779|694","Historia — Presencial|777|","Recursos Naturales Renovables — Presencial|771|691",
"Geología — Presencial|679|770","Pedagogía Técnica de la Mecatrónica — Presencial|620|760","Artes Musicales — Presencial|651|757",
"Administración de Empresas — Distancia|753|","Bioprocesos — Presencial|737|","Danza — Presencial|617|720",
"Filosofía — Presencial|710|","Contabilidad y Auditoría — Distancia|704|",
"Pedagogía de las Ciencias Experimentales (Matemáticas y Física) — Presencial|641|701","Artes Escénicas — Presencial|566|694",
"Pedagogía de las Ciencias Experimentales (Química y Biología) — Presencial|681|616","Administración Pública — Distancia|671|",
"Pedagogía de las Ciencias Experimentales (Informática) — Presencial|616|616","Antropología — Presencial|579|"]},

{id:"epn",short:"EPN",name:"Escuela Politécnica Nacional",kind:"epn",
 cLabel:"Mínimo oficial 2026-A",dLabel:"Referencia externa",
 base:"Mínimo oficial 2026-A + referencia externa + cupos reales",year:"2026",gen:"Media",
 note:"La EPN no publica puntajes reales de corte por carrera. Publica un mínimo oficial, que es un piso y casi siempre queda por debajo de la nota con la que realmente se consigue el cupo. Postulación = 75 % evaluación EPN + 25 % antecedentes académicos.",
 rows:[
"Ingeniería Civil|690|920|120|13","Software|770|908|80|5","Ingeniería Química|750|894|50|5","Ingeniería Ambiental|690|850|74|33",
"Física|690|841|25|9","Electrónica y Automatización|730|833|110|20","Economía|690|826|60|18","Petróleos|730|821|50|12",
"Geología|690|816|50|30","Telecomunicaciones|690|794|100|51","Matemática|690|790|35|13","Agroindustria|690|783|100|36",
"Matemática Aplicada|690|779|35|17","Ciencia de Datos e Inteligencia Artificial|770||70|10","Sistemas de Información|770||45|5",
"Computación|770|742|100|38","Electricidad|690|767|100|20","Tecnología Superior en Desarrollo de Software|690|765|90|25",
"Tecnología Superior en Redes y Telecomunicaciones|650|760|90|64","Ingeniería de la Producción|690|757|100|19",
"Tecnología Superior en Electromecánica|650|751|85|39","Tecnologías de la Información|690|749|100|32","Mecánica|710|689|130|28",
"Materiales|710||40|29","Mecatrónica|710||105|26","Administración de Empresas|690||120|44","Seguridad de Redes de Información|690||115|14",
"Tecnología Superior en Agua y Saneamiento Ambiental|650||25|17"]},

{id:"usecipol",short:"USECIPOL",name:"Universidad de Seguridad Ciudadana y Ciencias Policiales",kind:"floor",
 cLabel:"Mínimo oficial 2026",dLabel:"Referencia externa",
 base:"Mínimo oficial de la Guía del Postulante (800 sobre 1000)",year:"2026",gen:"Media-alta (piso)",
 note:"La Guía del Postulante 2026 fija 800 sobre 1000 para aprobar la evaluación de capacidades y competencias. Es el único mínimo expreso del documento. La USECIPOL no publica cortes ni cupos por carrera, así que el corte real puede ser mayor si hay más postulantes que cupos.",
 rows:["Seguridad Ciudadana y Ciencias Policiales (carrera focalizada)|800|","Gestión de Seguridad Ciudadana|800|","Gestión de Seguridad y Orden Público|800|","Inteligencia Estratégica y Prospectiva|800|","Investigación Criminal y Forense|800|"]},

{id:"espoch",short:"ESPOCH",name:"Escuela Superior Politécnica de Chimborazo",kind:"ref",conf:"B",
 cLabel:"Dato oficial",dLabel:"Referencia externa 2026",
 base:"Solo referencia externa (la ESPOCH declara que no hay mínimos)",year:"2026",gen:"Baja",
 note:"La ESPOCH declara que no existen puntajes mínimos ni referenciales oficiales: ingresan los mejores puntuados hasta llenar los cupos. La nota de postulación combina nota de grado y examen en partes iguales. Una nota de prensa de 2026 da cifras distintas para siete carreras (por ejemplo Minas 808 frente a 659).",
 rows:[
"Medicina — Riobamba||913","Bioquímica y Farmacia — Riobamba||832","Nutrición y Dietética — Riobamba||810","Ingeniería Química — Riobamba||796",
"Ingeniería Industrial — Riobamba||777","Diseño Gráfico — Riobamba||773","Administración de Empresas — Riobamba||771","Finanzas — Riobamba||757",
"Promoción de la Salud — Riobamba||757","Medicina Veterinaria — Riobamba||748","Contabilidad y Auditoría — Riobamba||745",
"Contabilidad y Auditoría — Morona Santiago||745","Gastronomía — Riobamba||744","Ingeniería Forestal — Riobamba||742",
"Ingeniería Automotriz — Riobamba||696","Turismo — Riobamba||694","Turismo — Orellana||694","Zootecnia — Riobamba||690",
"Zootecnia — Morona Santiago||690","Zootecnia — Orellana||690","Telecomunicaciones — Riobamba||687","Software — Riobamba||682",
"Gestión del Transporte — Riobamba||680","Matemática — Riobamba||680","Mecánica — Riobamba||677","Mercadotecnia — Riobamba||667",
"Agroindustria — Riobamba||665","Agronomía — Riobamba||659","Agronomía — Orellana||659","Minas — Morona Santiago||659",
"Estadística — Riobamba||658","Tecnologías de la Información — Riobamba||656","Tecnologías de la Información — Morona Santiago||656",
"Tecnologías de la Información — Orellana||656","Electrónica y Automatización — Riobamba||652","Mantenimiento Industrial — Riobamba||648",
"Ingeniería Ambiental — Riobamba||627","Ingeniería Ambiental — Morona Santiago||627","Ingeniería Ambiental — Orellana||627",
"Química — Riobamba||610","Recursos Naturales Renovables — Riobamba||610","Física — Riobamba||605"]},

{id:"utn",short:"UTN",name:"Universidad Técnica del Norte",kind:"ref",conf:"B",
 cLabel:"Dato oficial",dLabel:"Referencia externa",
 base:"Solo referencia externa",year:"2026 (periodo no declarado)",gen:"Baja",
 note:"La UTN no publica puntajes mínimos ni de corte por carrera. La lista viene de un sitio de terceros publicado en diciembre de 2026, sin periodo ni modalidad declarados. Sede Ibarra.",
 rows:[
"Medicina||928","Economía||916","Enfermería||860","Psicología||847","Fisioterapia||843","Ingeniería Industrial||832","Derecho||831",
"Nutrición y Dietética||826","Administración de Empresas||813","Biotecnología||811","Contabilidad y Auditoría||806",
"Pedagogía de los Idiomas Nacionales y Extranjeros (Inglés)||804","Ingeniería Automotriz||799","Psicopedagogía||796","Ingeniería Forestal||792",
"Mercadotecnia||792","Turismo||791","Educación Inicial||790","Software||788","Pedagogía de la Actividad Física y Deporte||782",
"Entrenamiento Deportivo||781","Pedagogía de las Artes y las Humanidades (Artes)||781","Mecatrónica||780","Gastronomía||779",
"Publicidad||778","Diseño Gráfico||773","Comunicación||772","Electricidad||769","Recursos Naturales Renovables||763","Educación Básica||761",
"Artes Plásticas||760","Agropecuaria||756","Textiles||755","Pedagogía de las Ciencias Experimentales (Matemáticas y Física)||725",
"Telecomunicaciones||718","Agroindustria||685","Tecnologías de la Información||670"]},

{id:"unach",short:"UNACH",name:"Universidad Nacional de Chimborazo",kind:"ref",conf:"B",
 cLabel:"Dato oficial",dLabel:"Referencia externa 2023",
 base:"Solo referencia externa",year:"2023",gen:"Baja",
 note:"La guía de oferta académica de la UNACH indica que ni la Subsecretaría de Acceso ni la universidad determinan puntajes de ingreso: entran los mejores puntajes. La lista viene de un sitio de terceros con fecha de 2023. Todas las carreras se dictan en Riobamba.",
 rows:[
"Medicina||933","Odontología||885","Enfermería||878","Psicología Clínica||871","Ingeniería Civil||847","Derecho||832","Laboratorio Clínico||827",
"Fisioterapia||819","Pedagogía de las Ciencias Experimentales (Informática)||811","Pedagogía de las Ciencias Experimentales (Matemáticas y Física)||811",
"Ingeniería Ambiental||781","Pedagogía de las Ciencias Experimentales (Química y Biología)||781","Arquitectura||750","Tecnologías de la Información||729",
"Psicopedagogía||723","Pedagogía de la Lengua y la Literatura||719","Pedagogía de las Artes y las Humanidades (Artes)||717",
"Pedagogía de la Historia y las Ciencias Sociales||716","Ingeniería Industrial||715","Diseño Gráfico||712","Educación Básica||712",
"Contabilidad y Auditoría||705","Pedagogía de la Actividad Física y Deporte||705","Telecomunicaciones||705","Economía||700","Educación Inicial||700",
"Comunicación||692","Pedagogía de los Idiomas Nacionales y Extranjeros (Inglés)||689","Agroindustria||676","Administración de Empresas||670","Turismo||670"]},

{id:"espe",short:"ESPE",name:"Universidad de las Fuerzas Armadas ESPE",kind:"ref",conf:"X",
 cLabel:"Dato oficial",dLabel:"Referencia externa 2020",
 base:"Solo referencia externa",year:"2020",gen:"Muy baja",
 note:"La ESPE no publica puntajes mínimos ni de corte por carrera. La única lista por carrera que se pudo verificar es de un sitio de terceros y remite a la oferta de 2020. Son los valores menos confiables de la página: úsalos solo como orden de magnitud.",
 rows:[
"Educación Básica — En línea (Rumiñahui)||913","Ingeniería Civil — Presencial (Rumiñahui)||883","Biotecnología — Presencial (Rumiñahui)||881",
"Biotecnología — Presencial (Santo Domingo)||881","Educación Inicial — Presencial (Rumiñahui)||854","Educación Inicial — En línea (Rumiñahui)||854",
"Administración de Empresas — Presencial (Rumiñahui)||826","Ingeniería Automotriz — Presencial (Latacunga)||822",
"Tecnologías de la Información — En línea (Rumiñahui)||822","Mercadotecnia — Presencial (Rumiñahui)||811","Electromecánica — Presencial (Latacunga)||762",
"Tecnología Superior en Automatización e Instrumentación — Presencial (Latacunga)||747","Economía — En línea (Rumiñahui)||737",
"Comercio Exterior — Presencial (Rumiñahui)||728","Contabilidad y Auditoría — Presencial (Latacunga)||722","Contabilidad y Auditoría — Presencial (Rumiñahui)||722",
"Mecatrónica — Presencial (Latacunga)||693","Mecatrónica — Presencial (Rumiñahui)||693","Tecnologías de la Información — Presencial (Santo Domingo)||681",
"Tecnología Superior en Electromecánica — Presencial (Latacunga)||679","Petroquímica — Presencial (Latacunga)||671",
"Tecnología Superior en Redes y Telecomunicaciones — Presencial (Latacunga)||658","Turismo — Presencial (Latacunga)||658","Turismo — Presencial (Rumiñahui)||658",
"Tecnología Superior en Mecánica Automotriz — Presencial (Latacunga)||648","Tecnología Superior en Seguridad y Prevención de Riesgos Laborales — Presencial (Latacunga)||648",
"Tecnologías Geoespaciales — Presencial (Rumiñahui)||645","Tecnología Superior en Logística y Transporte — Presencial (Latacunga)||643",
"Tecnología Superior en Mecánica Aeronáutica — Presencial (Latacunga)||640","Telecomunicaciones — Presencial (Rumiñahui)||635",
"Agropecuaria — Presencial (Rumiñahui)||617","Agropecuaria — Presencial (Santo Domingo)||617","Turismo — En línea (Rumiñahui)||615",
"Pedagogía de los Idiomas Nacionales y Extranjeros (Inglés) — En línea (Rumiñahui)||613","Software — Presencial (Latacunga)||598",
"Software — Presencial (Rumiñahui)||598","Mecánica — Presencial (Rumiñahui)||589","Pedagogía de la Actividad Física y Deporte — Presencial (Rumiñahui)||577"]},

{id:"espol",short:"ESPOL",name:"Escuela Superior Politécnica del Litoral",kind:"ref",conf:"X",
 cLabel:"Dato oficial",dLabel:"Referencia externa 2022",
 base:"Solo referencia externa; por reglamento no hay puntaje mínimo",year:"2022",gen:"Muy baja",
 note:"La ESPOL no tiene puntaje mínimo de postulación en ninguna carrera: asigna los cupos por mérito, de mayor a menor puntaje. Postulación = 75 % evaluación + 25 % nota de grado + acción afirmativa. La lista es de un sitio de terceros de 2022 y cubre solo 15 carreras; la ESPOL oferta más.",
 rows:["Telecomunicaciones||969","Ingeniería Civil||831","Mecatrónica||806","Matemática||792","Diseño Gráfico||767","Economía||766","Mecánica||726",
"Ingeniería Agrícola y Biológica||721","Minas||690","Geología||689","Alimentos||677","Oceanografía||673","Acuicultura||658","Arqueología||638","Logística y Transporte||628"]},

{id:"uta",short:"UTA",name:"Universidad Técnica de Ambato",kind:"uta",conf:"X",
 cLabel:"Dato oficial",dLabel:"Referencia externa 2022",
 base:"Solo referencia externa (2.ª etapa de postulación)",year:"2022",gen:"Muy baja",
 note:"La UTA no publica puntajes mínimos ni de corte por carrera. La lista viene de un sitio de terceros, que la declara como proyección estimada no oficial, y corresponde a una segunda etapa de 2022: los cupos mostrados son remanentes de esa etapa, no la oferta total. La prensa reportó Medicina con 856, frente a los 967 de la lista.",
 rows:["Medicina||967|1","Software||940|2","Enfermería||893|4","Fisioterapia||877|1","Derecho||872|1","Nutrición y Dietética||854|4",
"Administración de Empresas||827|4","Trabajo Social||820|2","Biotecnología||811|2","Diseño Gráfico||804|3","Contabilidad y Auditoría||803|3",
"Diseño Industrial||802|2","Ingeniería Industrial||788|1","Economía||787|1","Mercadotecnia||787|2","Psicopedagogía||786|1",
"Diseño Textil e Indumentaria||786|3","Medicina Veterinaria||771|2","Tecnologías de la Información||763|1","Alimentos||761|1",
"Pedagogía de los Idiomas Nacionales y Extranjeros||760|1","Educación Inicial||755|1","Turismo||743|3","Pedagogía de la Actividad Física y Deporte||740|2",
"Mecánica||728|4","Telecomunicaciones||715|5","Agronomía||707|4","Comunicación||667|40"]},

{id:"yachay",short:"Yachay",name:"Yachay Tech",kind:"ref",conf:"X",
 cLabel:"Dato oficial",dLabel:"Referencia externa 2022",
 base:"Solo referencia externa",year:"2022",gen:"Muy baja",
 note:"Yachay Tech no publica puntajes mínimos ni de corte por carrera en las fuentes consultadas. La única lista por carrera verificable es de un sitio de terceros de 2022: trátala como orden de magnitud. Todas las carreras se dictan en Urcuquí.",
 rows:["Agroindustria Alimentaria||968","Biomedicina||872","Geología||745","Biología||707","Química||699","Nanotecnología||691","Física||672"]}
];

function num(s){return s===""||s===undefined?null:Number(s)}
function norm(s){return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ ]+/g," ").replace(/\s+/g," ").trim()}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function $(id){return document.getElementById(id)}
function each(l,f){Array.prototype.forEach.call(l,f)}
function plural(n,a,b){return n+" "+(n===1?a:b)}
if(!$("np-app"))return;

var ALIAS={"pedagogia de los idiomas nacionales y extranjeros ingles":"Pedagogía de los Idiomas (Inglés)","pedagogia de los idiomas nacionales y extranjeros":"Pedagogía de los Idiomas (Inglés)","seguridad ciudadana y ciencias policiales carrera focalizada":"Seguridad Ciudadana y Ciencias Policiales"};
var FAM=[
 ["edu",/educacion|pedagogia|psicopedagogia|entrenamiento deportivo|psicologia educativa/],
 ["salud",/medicina(?! veterinaria)|enfermeria|odontologia|obstetricia|fisioterapia|laboratorio clinico|nutricion|imagenologia|fonoaudiologia|terapia ocupacional|prehospitalaria|promocion de la salud|bioquimica|biomedicina|psicologia clinica/],
 ["agro",/agronomia|agropecuaria|veterinaria|zootecnia|acuicultura|agricola/],
 ["tic",/software|computacion|sistemas de informacion|tecnologias de la informacion|ciencia de datos|telecomunicaciones|redes|electronica/],
 ["arte",/diseno|artes|danza|textil|arquitectura/],
 ["tierra",/quimica|ambiental|recursos naturales|forestal|petroleos|petroquimica|minas|geologia|oceanografia|agua y saneamiento|bioprocesos|biotecnologia|alimentos|agroindustria|nanotecnologia/],
 ["ing",/civil|industrial|produccion|mecanica|mecatronica|electricidad|electromecanica|automotriz|materiales|mantenimiento|automatizacion|aeronautica|logistica|transporte|geoespaciales|riesgos laborales/],
 ["cien",/matematica|fisica|estadistica|biologia/],
 ["neg",/economia|administracion|finanzas|contabilidad|mercadotecnia|comercio|turismo|gastronomia/],
 ["soc",/derecho|politicas|sociologia|trabajo social|comunicacion|publicidad|antropologia|historia|filosofia|arqueologia|psicologia|seguridad|criminal|inteligencia estrategica/]
];
var SYN={medico:"medicina",doctor:"medicina",sistemas:"sistemas informacion computacion software",informatica:"computacion software informacion",programacion:"software",programador:"software",ingles:"idiomas ingles",profesor:"pedagogia educacion",docente:"pedagogia educacion",maestro:"pedagogia educacion",abogado:"derecho",leyes:"derecho",psicologo:"psicologia",enfermero:"enfermeria",dentista:"odontologia",contador:"contabilidad",veterinario:"veterinaria",policia:"seguridad policiales",arquitecto:"arquitectura",ia:"inteligencia artificial datos",negocios:"administracion empresas",marketing:"mercadotecnia",robotica:"mecatronica",nutricionista:"nutricion",periodismo:"comunicacion",ambiente:"ambiental",petroleo:"petroleos",carros:"automotriz",autos:"automotriz"};
var STOP={de:1,la:1,las:1,los:1,y:1,e:1,en:1,el:1,del:1,a:1};
/* Confianza en palabras simples */
var CONF={A:["s","Dato confiable"],M:["s","Dato confiable"],B:["a","Dato aproximado"],X:["o","Dato antiguo"]};

/* ---------- datos ---------- */
var CAR={},CARL=[],NOF=0;
U.forEach(function(u){
  u.rows.forEach(function(r){
    var p=r.split("|"),c=num(p[1]),d=num(p[2]),parts=p[0].split(" — ");
    var est=Math.max(c===null?-1:c,d===null?-1:d),conf;
    if(u.kind==="epn")conf=(d===null||d<c)?"B":"M";
    else if(u.kind==="cohort")conf=d===null?"M":(Math.abs(d-c)>80?"B":"A");
    else if(u.kind==="floor")conf="A";
    else conf=u.conf;
    var title=parts[0],cname=ALIAS[norm(title)]||title,ck=norm(cname);
    if(!CAR[ck]){var fam="";for(var i=0;i<FAM.length;i++){if(FAM[i][1].test(ck)){fam=FAM[i][0];break}}CAR[ck]={key:ck,name:cname,fam:fam,items:[],words:ck.split(" ")};CARL.push(CAR[ck])}
    CAR[ck].items.push({u:u,det:parts[1]||"",est:est,conf:conf});NOF++;
  });
});
CARL.forEach(function(c){var s={};c.items.forEach(function(i){s[i.u.id]=1});c.nu=Object.keys(s).length;c.min=Math.min.apply(null,c.items.map(function(i){return i.est}))});

/* ---------- búsqueda ---------- */
function tokens(q){return norm(q).split(" ").filter(function(t){return t&&!STOP[t]})}
function score(c,qn,toks){
  if(!toks.length)return 0;
  if(c.key===qn)return 1000;
  var s=0,hit=0,soft=0;
  if(c.key.indexOf(qn)===0)s+=500;
  toks.forEach(function(t){
    if(c.words.some(function(w){return w.indexOf(t)===0||(t.length>=5&&w.indexOf(t.slice(0,5))===0)})){hit++;return}
    var syn=SYN[t];
    if(syn){var k=syn.split(" ").filter(function(sw){return c.words.some(function(w){return w.indexOf(sw)===0})}).length;if(k){soft++;s+=k*15}}
  });
  if(hit+soft===toks.length)s+=200+hit*20+soft*12;else if(hit+soft>0)s+=60*(hit+soft)/toks.length;
  if(s>0){s+=c.nu*2;s-=c.key.length*.15}
  return s;
}
function search(q){var qn=norm(q),t=tokens(q);return CARL.map(function(c){return {c:c,s:score(c,qn,t)}}).filter(function(r){return r.s>0}).sort(function(a,b){return b.s-a.s})}
function similar(c){
  return CARL.filter(function(o){return o!==c&&o.fam&&o.fam===c.fam}).map(function(o){
    var sh=o.words.filter(function(w){return w.length>3&&c.words.indexOf(w)>-1}).length;
    return {o:o,s:sh*10+o.nu};
  }).sort(function(a,b){return b.s-a.s}).slice(0,6).map(function(r){return r.o});
}

/* ---------- dibujo ---------- */
var mine=null,current=null,isExample=true;
function status(est){
  if(mine===null)return "";
  var d=mine-est;
  if(d>=0)return '<span class="np-status ok">✓ Alcanzas</span>';
  return '<span class="np-status '+(d>=-30?'near':'no')+'">Te faltan '+(-d)+'</span>';
}
function render(others){
  var res=$("np-res"),sim=$("np-sim");
  if(!current){res.innerHTML="";sim.innerHTML="";return}
  var c=current,its=c.items.slice().sort(function(a,b){return b.est-a.est});
  var k=mine===null?0:its.filter(function(i){return mine>=i.est}).length;
  var line=isExample?'Ejemplo. Escribe tu carrera arriba y pulsa <b>Buscar</b>.':'Está en <b>'+plural(c.nu,"universidad","universidades")+'</b>. De la nota más alta a la más baja.';
  if(mine!==null)line+='<br>Con <b>'+mine+'</b> alcanzas <b>'+k+' de '+its.length+'</b>'+(its.length>c.nu?' opciones':'')+'.';
  var used={};its.forEach(function(i){used[i.conf]=1});
  var legend=[["s","Dato confiable","publicado por la universidad"],["a","Dato aproximado","de otras fuentes"],["o","Dato antiguo","de 2020 a 2022, confírmalo"]].filter(function(l){return its.some(function(i){return CONF[i.conf][0]===l[0]})});
  res.innerHTML='<div class="np-head"><img src="assets/img/matty-descubriendo.png" alt="" width="56" height="76"><div><h2>'+esc(c.name)+'</h2><p>'+line+'</p></div></div>'+
    (others&&others.length?'<div class="np-other"><span>¿Buscabas otra?</span>'+others.map(function(o){return '<button type="button" class="np-chip" data-k="'+esc(o.key)+'">'+esc(o.name)+'</button>'}).join("")+'</div>':'')+
    '<div class="np-cards">'+its.map(function(i){
      var cf=CONF[i.conf],ok=mine!==null&&mine>=i.est;
      return '<div class="np-card'+(ok?' ok':'')+'"><span class="np-uni">'+esc(i.u.short)+'</span><span class="np-name">'+esc(i.u.name)+'</span>'+
        '<span class="np-info">'+(i.det?'<span>'+esc(i.det)+'</span>':'')+'<span class="np-dot '+cf[0]+'">'+cf[1]+'</span></span>'+
        '<span class="np-score">'+i.est+'</span>'+(status(i.est)||'<span></span>')+'</div>';
    }).join("")+'</div>'+
    '<p class="np-legend">'+legend.map(function(l){return '<span><span class="np-dot '+l[0]+'">'+l[1]+'</span>: '+l[2]+'</span>'}).join("")+'</p>';
  each(res.querySelectorAll(".np-chip"),function(b){b.addEventListener("click",function(){go(CAR[b.getAttribute("data-k")],false)})});
  var s=similar(c);
  sim.innerHTML=s.length?'<h3>Carreras parecidas</h3><div class="np-simgrid">'+s.map(function(o){
    return '<button type="button" class="np-simcard" data-k="'+esc(o.key)+'"><b>'+esc(o.name)+'</b><span>Desde <strong>'+o.min+'</strong> · '+plural(o.nu,"universidad","universidades")+'</span></button>';
  }).join("")+'</div>':'';
  each(sim.querySelectorAll(".np-simcard"),function(b){b.addEventListener("click",function(){go(CAR[b.getAttribute("data-k")],true)})});
}
function go(c,scroll,others){
  current=c;isExample=false;$("np-q").value=c.name;hideSugg();$("np-err").hidden=true;render(others);
  if(scroll)$("np-res").scrollIntoView({behavior:"smooth",block:"start"});
}
function runSearch(){
  var q=$("np-q").value.trim(),err=$("np-err");
  if(!q){err.textContent="Escribe una carrera, por ejemplo Medicina.";err.hidden=false;$("np-q").focus();return}
  var r=search(q);
  if(!r.length){current=null;render();$("np-sim").innerHTML="";err.hidden=true;
    $("np-res").innerHTML='<div class="np-empty"><img src="assets/img/matty-observando.png" alt=""><span>No encontré «'+esc(q)+'». Prueba con otra palabra, como «salud», «sistemas» o «profesor».</span></div>';return}
  go(r[0].c,true,r.slice(1).filter(function(x){return x.s>=150}).slice(0,4).map(function(x){return x.c}));
}

/* ---------- sugerencias ---------- */
var sugg=$("np-sugg"),qin=$("np-q"),sel=-1,cur=[];
function hideSugg(){sugg.hidden=true;qin.setAttribute("aria-expanded","false");qin.removeAttribute("aria-activedescendant");sel=-1}
function showSugg(){
  var q=qin.value.trim();if(q.length<2){hideSugg();return}
  cur=search(q).slice(0,6);if(!cur.length){hideSugg();return}
  sugg.innerHTML=cur.map(function(r,i){return '<li role="option" id="np-opt'+i+'" aria-selected="false" data-i="'+i+'">'+esc(r.c.name)+'</li>'}).join("");
  sugg.hidden=false;qin.setAttribute("aria-expanded","true");sel=-1;
  each(sugg.children,function(li){li.addEventListener("mousedown",function(e){e.preventDefault();go(cur[+li.getAttribute("data-i")].c,true)})});
}
qin.addEventListener("input",showSugg);
qin.addEventListener("blur",function(){setTimeout(hideSugg,120)});
qin.addEventListener("keydown",function(e){
  if(sugg.hidden||!cur.length)return;
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+cur.length)%cur.length;each(sugg.children,function(li,i){li.setAttribute("aria-selected",i===sel?"true":"false")});qin.setAttribute("aria-activedescendant","np-opt"+sel)}
  else if(e.key==="Escape")hideSugg();
  else if(e.key==="Enter"&&sel>-1){e.preventDefault();go(cur[sel].c,true)}
});
$("np-form").addEventListener("submit",function(e){e.preventDefault();runSearch()});
$("np-mine").addEventListener("input",function(e){var v=parseInt(e.target.value,10);mine=(isNaN(v)||v<0||v>1000)?null:v;render()});
["Medicina","Software","Derecho","Enfermería","Ingeniería Civil"].forEach(function(n){
  var c=CAR[norm(n)];if(!c)return;
  var b=document.createElement("button");b.type="button";b.className="np-chip";b.textContent=n;
  b.addEventListener("click",function(){go(c,true)});$("np-quick").appendChild(b);
});
$("np-n-carreras").textContent=CARL.length;
current=CAR[norm("Medicina")];render();
})();
