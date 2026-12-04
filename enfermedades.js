/**
 * AgroVida - Módulo de Enfermedades y Plagas Agrícolas
 * Catálogo técnico oficial validado:
 * - Corteva Agriscience (Papa)
 * - Doctor Agro Perú (Arveja y leguminosas)
 * - Portal Frutícola (Haba y Quinua)
 * - Yara Perú (Maíz y Choclo)
 */

const EnfermedadesModule = {
  catalogoBase: [
    {
      "id": "enf_papa_gota_corteva",
      "nombre": "Gota o Tizón tardío de la papa",
      "nombreCientifico": "Phytophthora infestans",
      "cultivos": [
        "Papa",
        "Tomate"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Corteva Agriscience (corteva.com)",
      "severidad": "Alta",
      "sintomas": "Manchas necróticas acuosas irregulares en los márgenes y ápices de las hojas, de verde oscuro a marrón y negro. En condiciones de alta humedad aparece una vellosidad blanca en el envés (esporangióforos). En tallos causa lesiones anilladas que quiebran la planta. En los tubérculos genera una pudrición seca de color castaño-rojizo bajo la piel.",
      "causas": "Oomiceto altamente destructivo favorecido por humedad relativa superior al 85%, neblinas frecuentes y temperaturas frescas de 12°C a 20°C. Las esporas se dispersan rápidamente por viento y salpicaduras de lluvia.",
      "prevencion": "Monitoreo preventivo continuo. Utilizar tubérculo-semilla certificado libre de patógenos. Respetar distancias entre surcos de 80 a 90 cm para ventilación. Realizar aporque alto para cubrir los tubérculos y evitar que las esporas lavadas penetren.",
      "queHacer": "Manejo según programa fitosanitario Corteva: Aplicaciones preventivas y curativas con fungicidas especializados de alta eficacia como Zorvec® Encantia® (acción sistémica prolongada), Curzate® M-8, Equation® Pro y protectores multisitio como Dithane™ M-45 WP NT o Cobrethane™.",
      "practicasEvitar": "No regar por aspersión al final de la tarde o en la noche. No abandonar rastrojos ni plantas voluntarias ('huachas') infectadas en el campo. Evitar el exceso de fertilización nitrogenada que hace el tejido foliar más tierno y susceptible.",
      "evitarRecurrencia": "Rotación de cultivos por mínimo 3 campañas sin solanáceas y desinfección preventiva del terreno."
    },
    {
      "id": "enf_papa_tizon_temprano_corteva",
      "nombre": "Tizón temprano de la papa",
      "nombreCientifico": "Alternaria solani",
      "cultivos": [
        "Papa",
        "Tomate"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Corteva Agriscience (corteva.com)",
      "severidad": "Media",
      "sintomas": "Manchas circulares u ovales castaño oscuro a negro en hojas inferiores, caracterizadas por presentar anillos concéntricos en forma de diana o 'tiro al blanco'. Las hojas afectadas se tornan amarillas, se secan y quedan adheridas al tallo.",
      "causas": "Hongo que sobrevive en rastrojos secos y malezas solanáceas. Prolifera con la alternancia de períodos húmedos (rocío nocturno) y días cálidos y secos (22°C - 28°C), común en plantas bajo estrés nutricional.",
      "prevencion": "Garantizar una nutrición balanceada (adecuado aporte de potasio y magnesio). Evitar el estrés hídrico. Manejo de rastrojos mediante arado profundo.",
      "queHacer": "Tratamientos foliares recomendados por Corteva: Aplicación de fungicidas como Fontelis® (carboxamida de última generación) en rotación con Dithane™ M-45 WP NT para prevenir resistencias.",
      "practicasEvitar": "Evitar el estrés por sequía seguido de sobre-riego. No descuidar las hojas inferiores de la planta.",
      "evitarRecurrencia": "Eliminar rastrojos de cosechas previas e incorporar materia orgánica descompuesta al suelo."
    },
    {
      "id": "enf_papa_gorgojo_corteva",
      "nombre": "Gorgojo de los Andes / Gusano blanco de la papa",
      "nombreCientifico": "Premnotrypes vorax",
      "cultivos": [
        "Papa"
      ],
      "foto": "enfermedades/Gusano blanco de la papa.png",
      "fotos": [
        "enfermedades/Gusano blanco de la papa.png"
      ],
      "fuente": "Corteva Agriscience (corteva.com)",
      "severidad": "Alta",
      "sintomas": "Adultos provocan mordeduras semicirculares características en los bordes de las hojas ('en forma de media luna'). El daño principal lo causan las larvas que barrenan el interior de los tubérculos, excavando galerías cavernosas llenas de excrementos oscuros, destruyendo por completo la calidad comercial.",
      "causas": "Insecto coleóptero no volador endémico de los Andes. Los adultos emergen del suelo con las primeras lluvias y caminan desde lotes infestados hacia las nuevas siembras.",
      "prevencion": "Zanjas perimetrales con plástico en los linderos para atrapar adultos caminadores. Cosecha oportuna sin demoras en el terreno. Uso de semilla limpia sin orificios.",
      "queHacer": "Manejo químico según Corteva: Aplicaciones dirigidas al cuello de la planta y base de los tallos durante la emergencia y el aporque con insecticidas como Vydate® C-LV o Exalt® en rotación estratégica.",
      "practicasEvitar": "No transportar tubérculos agusanados a almacenes sanos ni botar papas con gusano al borde de la chacra.",
      "evitarRecurrencia": "Rotación rigurosa con pastos, cereales o leguminosas. Dejar aves en el lote tras la cosecha para predación de larvas."
    },
    {
      "id": "enf_papa_polilla_corteva",
      "nombre": "Polilla de la papa y Polilla guatemalteca",
      "nombreCientifico": "Tecia solanivora / Phthorimaea operculella",
      "cultivos": [
        "Papa"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Corteva Agriscience (corteva.com)",
      "severidad": "Alta",
      "sintomas": "Larvas que penetran en los tubérculos formando túneles superficiales y profundos tanto en campo como en bodegas de almacenamiento. Se observa aserrín oscuro expulsado por los orificios de entrada. Facilita la entrada de bacterias pudridoras.",
      "causas": "Microlepidópteros con altísima capacidad de reproducción en épocas secas y cálidas. Las hembras ovipositan en el suelo cerca de las raíces cuando este se agrieta por falta de humedad.",
      "prevencion": "Mantener el suelo con humedad constante para evitar agrietamientos en surcos. Aporque alto y compacto para que las polillas no alcancen los tubérculos. Uso de trampas de feromona.",
      "queHacer": "Control fitosanitario recomendado por Corteva: Aplicaciones foliares y a la base con insecticidas como Lannate™ 40, Closer™ 240 SC, Toretto™ o Exalt® al detectar vuelo de adultos.",
      "practicasEvitar": "No dejar tubérculos expuestos a la luz del sol en la superficie de los surcos ni almacenar papas sin seleccionar.",
      "evitarRecurrencia": "Limpieza profunda y encalado de paredes de almacenes de papa antes de guardar la nueva cosecha."
    },
    {
      "id": "enf_papa_rizoctonia_corteva",
      "nombre": "Costra negra y chancro del tallo en papa",
      "nombreCientifico": "Rhizoctonia solani",
      "cultivos": [
        "Papa"
      ],
      "foto": "enfermedades/Rhizoctonia solani.jpg",
      "fotos": [
        "enfermedades/Rhizoctonia solani.jpg"
      ],
      "fuente": "Corteva Agriscience (corteva.com)",
      "severidad": "Media",
      "sintomas": "En tubérculos: costras negras irregulares muy duras adheridas a la piel (esclerocios) que parecen terrones de tierra pero no se caen al lavar. En brotes y tallos subterráneos: lesiones necróticas hundidas de color marrón que estrangulan el brote y causan fallas en la emergencia.",
      "causas": "Hongo habitante común del suelo y transmitido en tubérculos semilla infectados. Favorecido por siembras en suelos fríos, pesados y con drenaje deficiente.",
      "prevencion": "Desinfección de semilla antes de sembrar. Siembra superficial en cama caliente para acelerar la emergencia de los brotes y aporcar luego gradualmente.",
      "queHacer": "Aplicar fungicidas curasemillas específicos y bioestimulantes de enraizamiento. Tratamientos al fondo del surco al momento de la siembra.",
      "practicasEvitar": "No sembrar en terrenos pesados inundables ni usar tubérculos con presencia evidente de costras negras.",
      "evitarRecurrencia": "Solarización del suelo en época de estiaje y rotación larga con abonos verdes."
    },
    {
      "id": "enf_arveja_minador_doctoragro",
      "nombre": "Mosca minadora de la arveja",
      "nombreCientifico": "Liriomyza huidobrensis",
      "cultivos": [
        "Arvejas",
        "Haba"
      ],
      "foto": "img/cultivos/arveja-mosca-minadora.png",
      "fotos": [
        "img/cultivos/arveja-mosca-minadora.png"
      ],
      "fuente": "Doctor Agro Perú (doctoragro.pe)",
      "severidad": "Alta",
      "sintomas": "Las larvas se alimentan del parénquima foliar excavando galerías o minas serpenteantes translúcidas y sinuosas que secan el tejido foliar. Los adultos realizan perforaciones de alimentación y oviposición en hojas y vainas tiernas, dejando cicatrices necróticas que demeritan gravemente la calidad exportable del grano verde.",
      "causas": "Plaga clave en los valles de arveja del Perú. Los adultos presentan máxima actividad al mediodía con alta radiación solar (ocultándose en días nublados bajo las hojas). La oviposición es intensa en las primeras horas de la mañana.",
      "prevencion": "Manejo Integrado según Doctor Agro: Instalación de cercos vivos con maíz alrededor de la parcela para albergar y fomentar fauna benéfica. Colocación de trampas pegantes amarillas (100 trampas/ha) para captura masiva de adultos. Fomento del parasitoide biológico nativo Halticoptera arduine.",
      "queHacer": "Lavados fitosanitarios con jabón potásico al 1-2% para limpiar hojas y oviposiciones. Aplicación de insecticidas selectivos y de bajo impacto (reguladores de crecimiento o grupo IRAC 30) respetando rigurosamente los Límites Máximos de Residuos (LMR).",
      "practicasEvitar": "No aplicar insecticidas piretroides o fosforados de amplio espectro que eliminan a las avispitas parasitoides benéficas.",
      "evitarRecurrencia": "Eliminación inmediata de rastrojos luego de la cosecha y rotación con cultivos no hospederos."
    },
    {
      "id": "enf_arveja_prodiplosis_doctoragro",
      "nombre": "Mosquilla de los brotes o 'Caracha' en arveja",
      "nombreCientifico": "Prodiplosis longifila",
      "cultivos": [
        "Arvejas",
        "Haba"
      ],
      "foto": "img/cultivos/arveja-dano-prodiplosis.png",
      "fotos": [
        "img/cultivos/arveja-dano-prodiplosis.png"
      ],
      "fuente": "Doctor Agro Perú (doctoragro.pe)",
      "severidad": "Alta",
      "sintomas": "Las larvas raspan y dañan los tejidos meristemáticos tiernos, provocando encrespamiento, oscurecimiento y atrofia de los brotes en crecimiento (aspecto de 'escoba de bruja'). Causa aborto y caída masiva de botones florales, y en las vainas en formación genera deformaciones severas, curvaturas y costras corchosas ('caracha').",
      "causas": "Díptero cecidómido de hábitos sumamente crípticos. Posee un ciclo biológico sumamente rápido (de 9 a 11 días en épocas cálidas de verano), con múltiples generaciones superpuestas. Los adultos muestran mayor actividad durante las horas del crepúsculo.",
      "prevencion": "Control cultural estricto: Eliminación constante de malezas hospederas en bordos, acequias y caminos colindantes. Riegos oportunos sin generar estrés a la planta.",
      "queHacer": "Soluciones técnicas Doctor Agro: Lavados a alta presión al final de la tarde utilizando jabón potásico enriquecido con coadyuvantes siliconados (adherentes) para atrapar e inmovilizar a los adultos al momento de su vuelo. Rotación estratégica de insecticidas de contacto e ingestión para romper ciclos biológicos.",
      "practicasEvitar": "No regar en exceso ni permitir brotes etiolados débiles. Evitar aplicaciones al mediodía cuando los adultos están ocultos.",
      "evitarRecurrencia": "Mantener limpios los canales de regadío y monitorear brotes tiernos semanalmente."
    },
    {
      "id": "enf_arveja_gusanos_doctoragro",
      "nombre": "Gusanos de tierra y cortadores de brotes en arveja",
      "nombreCientifico": "Copitarsia sp. / Spodoptera sp. / Chrysodeixis includens",
      "cultivos": [
        "Arvejas",
        "Haba"
      ],
      "foto": "img/cultivos/arveja-dano-gusano.png",
      "fotos": [
        "img/cultivos/arveja-dano-gusano.png"
      ],
      "fuente": "Doctor Agro Perú (doctoragro.pe)",
      "severidad": "Media",
      "sintomas": "En plántulas recién emergidas: corte a ras del cuello del tallo provocando la caída y muerte de la plantita. En plantas en floración y fructificación: las larvas esqueletizan las hojas o perforan directamente las vainas verdes para alimentarse de los granos tiernos en llenado.",
      "causas": "Lepidópteros de hábitos crepusculares y nocturnos. Durante el día las larvas permanecen ocultas bajo el suelo, terrones o malezas secas para protegerse del sol y aves.",
      "prevencion": "Recomendaciones Doctor Agro: Riegos de machaco pesados previos a la siembra para anegar el suelo y ahogar pupas invernantes. Buena preparación y desmenuzado del terreno. Trampas de melaza fermentada para captura de polillas adultas.",
      "queHacer": "Aplicación de agentes biológicos específicos como Bacillus thuringiensis (Bt) cepa Kurstaki o nematodos entomopatógenos (Steinernema carpocapsae) en pulverizaciones al atardecer cuando las orugas salen a alimentarse.",
      "practicasEvitar": "No dejar terrones grandes en el suelo tras el arado que sirvan de madriguera diurna para las orugas.",
      "evitarRecurrencia": "Deshierbes tempranos a los 20-25 días para suprimir hospederos silvestres."
    },
    {
      "id": "enf_arveja_chupadera_doctoragro",
      "nombre": "Chupadera fungosa de la arveja",
      "nombreCientifico": "Rhizoctonia solani",
      "cultivos": [
        "Arvejas",
        "Haba"
      ],
      "foto": "img/cultivos/arveja-chupadera.png",
      "fotos": [
        "img/cultivos/arveja-chupadera.png"
      ],
      "fuente": "Doctor Agro Perú (doctoragro.pe)",
      "severidad": "Alta",
      "sintomas": "Lesión hundida de color castaño-rojizo que circunda y estrangula el cuello del tallito a nivel del suelo. Las plantitas jóvenes se marchitan rápidamente, se doblan y mueren ('damping-off'), dejando claros vacíos en los surcos de siembra.",
      "causas": "Hongo telúrico favorecido por suelos pesados, arcillosos o con mal drenaje, sumado a temperaturas templadas y exceso de humedad en los primeros riegos.",
      "prevencion": "Adecuada nivelación del terreno para impedir empozamientos de agua. Sembrar sobre el lomo del surco y no en el fondo. Tratamiento preventivo de la semilla con cepas antagonistas de Trichoderma harzianum.",
      "queHacer": "Suspender riegos pesados de inmediato y abrir zanjas de drenaje. Aplicación dirigida al cuello con caldo sulfocálcico o fungicidas protectores de suelo.",
      "practicasEvitar": "No sembrar semilla sin desinfectar. Evitar enterrar la semilla a más de 5 cm de profundidad.",
      "evitarRecurrencia": "Incorporar materia orgánica bien compostada que aumente la microfauna antagonista del suelo."
    },
    {
      "id": "enf_arveja_botrytis_doctoragro",
      "nombre": "Moho gris o Pudrición por Botrytis en arveja",
      "nombreCientifico": "Botrytis cinerea",
      "cultivos": [
        "Arvejas",
        "Haba"
      ],
      "foto": "img/cultivos/arveja-botrytis.png",
      "fotos": [
        "img/cultivos/arveja-botrytis.png"
      ],
      "fuente": "Doctor Agro Perú (doctoragro.pe)",
      "severidad": "Alta",
      "sintomas": "Manchas acuosas marrón claro en flores, vainas y hojas senescentes que rápidamente se cubren de un denso micelio o moho algodonoso gris cenizo. Provoca caída de flores fecundadas y pudrición blanda de vainas listas para cosecha o en poscosecha.",
      "causas": "Hongo necrotrófico oportunista activado por lluvias continuas, neblina, humedad relativa >90% y temperaturas entre 15°C y 22°C. Aprovecha los pétalos marchitos que quedan pegados a la vaina.",
      "prevencion": "Manejo según Doctor Agro: Tutorado adecuado de la arveja con cañas y rafia para levantar el follaje del suelo. Respetar distanciamientos amplios para permitir el paso de corrientes de aire.",
      "queHacer": "Eliminación manual de hojas y vainas infectadas. Pulverizaciones preventivas con productos a base de azufre micronizado, oxicloruro de cobre o fungicidas botricidas específicos antes del cierre de hilera.",
      "practicasEvitar": "No mojar las flores y vainas durante riegos por aspersión. No cosechar con vainas húmedas de rocío.",
      "evitarRecurrencia": "Recojo y quema de rastrojos infectados al terminar la campaña para eliminar esclerocios."
    },
    {
      "id": "enf_arveja_oidium_doctoragro",
      "nombre": "Oídium o Cenicilla de la arveja",
      "nombreCientifico": "Erysiphe pisi",
      "cultivos": [
        "Arvejas"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Doctor Agro Perú (doctoragro.pe)",
      "severidad": "Media",
      "sintomas": "Manchas pulverulentas blanquecinas de aspecto harinoso o talco sobre la superficie de hojas, tallos y vainas. Al avanzar cubre toda la lámina foliar, volviéndola clorótica, arrugada y seca prematuramente. En ataques tardíos mancha las vainas verdes desmereciendo la calidad comercial.",
      "causas": "Hongo biotrófico favorecido por clima seco con alta humedad atmosférica nocturna (rocío) y temperaturas moderadas de 18°C a 25°C.",
      "prevencion": "Empleo de variedades con resistencia genética. Adecuada ventilación del dosel mediante tutorado y distanciamiento entre líneas.",
      "queHacer": "Aplicaciones oportunas de azufre micronizado soluble o biofungicidas a base de Bacillus subtilis. Tratamientos preventivos antes de la floración masiva.",
      "practicasEvitar": "Evitar densidades de siembra excesivas que impidan la insolación del follaje. No aplicar azufre con temperaturas superiores a 28°C.",
      "evitarRecurrencia": "Eliminar rastrojos tras la cosecha y rotar con maíz o papa."
    },
    {
      "id": "enf_arveja_pulgon_doctoragro",
      "nombre": "Pulgón verde de la arveja",
      "nombreCientifico": "Acyrthosiphon pisum",
      "cultivos": [
        "Arvejas",
        "Haba"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Doctor Agro Perú (doctoragro.pe)",
      "severidad": "Media",
      "sintomas": "Colonias densas de pulgones verdes agrupados en los brotes tiernos, envés de hojas y pedúnculos florales. Succionan savia causando amarillamiento, encrespamiento foliar y marchitez. Excretan abundante melaza azucarada sobre la cual se instala el hongo fumagina (negrilla). Además es vector de virus fitopatógenos.",
      "causas": "Afídido favorecido por épocas secas y templadas. Presenta alta tasa reproductiva por partenogénesis.",
      "prevencion": "Conservación y suelta de mariquitas (Hippodamia convergens / Cycloneda sanguínea), crisopas y sírfidos predadores. Trampas pegantes amarillas.",
      "queHacer": "Lavados con jabón potásico o aceite agrícola al 1% al detectar los primeros focos. Uso de insecticidas aficidas específicos respetando los periodos de carencia.",
      "practicasEvitar": "Evitar aplicaciones indiscriminadas de insecticidas de amplio espectro que eliminen a los enemigos naturales.",
      "evitarRecurrencia": "Monitoreo constante de brotes apicales desde la tercera semana tras la siembra."
    },
    {
      "id": "enf_arveja_antracnosis_doctoragro",
      "nombre": "Antracnosis de la arveja",
      "nombreCientifico": "Ascochyta pisi",
      "cultivos": [
        "Arvejas"
      ],
      "foto": "enfermedades/Antracnosis de la arveja.jpg",
      "fotos": [
        "enfermedades/Antracnosis de la arveja.jpg"
      ],
      "fuente": "Doctor Agro Perú (doctoragro.pe)",
      "severidad": "Media",
      "sintomas": "Manchas circulares u ovales ligeramente deprimidas de color pardo o canela claro con un margen marrón oscuro bien delimitado. En el centro de las lesiones se observan diminutos puntos negros (picnidios). En las vainas causa lesiones hundidas que alcanzan las semillas, tiñéndolas de marrón.",
      "causas": "Hongo transmitido principalmente por semilla infectada y rastrojos húmedos. Requiere lluvias o riegos por aspersión para liberar esporas.",
      "prevencion": "Empleo obligatorio de semilla certificada y desinfectada. Rotación de cultivos mínima de 2 a 3 años sin leguminosas.",
      "queHacer": "Tratamiento preventivo a la semilla. En campo, pulverizaciones con fungicidas protectores de contacto (mancozeb, oxicloruro de cobre) al inicio de floración si hay condiciones de lluvia.",
      "practicasEvitar": "No sembrar semilla proveniente de campos con presencia de manchas en vainas. Evitar el riego por aspersión durante el llenado de vainas.",
      "evitarRecurrencia": "Destrucción o compostaje controlado de rastrojos de cosecha."
    },
    {
      "id": "enf_haba_mancha_chocolate",
      "nombre": "Mancha chocolate de la haba",
      "nombreCientifico": "Botrytis fabae",
      "cultivos": [
        "Haba",
        "Arvejas"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Portal Frutícola (portalfruticola.com)",
      "severidad": "Alta",
      "sintomas": "Pequeñas manchas circulares de color chocolate marrón-rojizo en hojas y tallos. En condiciones de alta humedad, las manchas aumentan de tamaño rápidamente, se tornan negras y coalescen, cubriendo toda la hoja y provocando una severa defoliación y caída de flores.",
      "causas": "Hongo patógeno clave del haba estimulado por humedad relativa superior al 80%, neblinas prolongadas y temperaturas frescas (15°C a 20°C).",
      "prevencion": "Semilla garantizada limpia y desinfectada. Densidades de siembra amplias (70-80 cm entre surcos) que faciliten la circulación de aire y penetración del sol.",
      "queHacer": "Aplicaciones preventivas con fungicidas cúpricos (oxicloruro de cobre, caldo bordelés) o biofungicidas antagonistas (Trichoderma). Poda de hojas basales infectadas.",
      "practicasEvitar": "No realizar riegos por aspersión pesados en horas de la tarde que dejen el follaje mojado toda la noche.",
      "evitarRecurrencia": "Rotación con papa o maíz/choclo y eliminación de rastrojos infestados."
    },
    {
      "id": "enf_haba_roya",
      "nombre": "Roya del haba",
      "nombreCientifico": "Uromyces viciae-fabae",
      "cultivos": [
        "Haba"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Portal Frutícola (portalfruticola.com)",
      "severidad": "Media",
      "sintomas": "Pequeñas pústulas circulares de color pardo-anaranjado o herrumbroso en el envés de las hojas y tallos tiernos, rodeadas por un halo clorótico amarillo. Al secarse, las pústulas liberan un polvillo marrón oscuro de esporas, secando el follaje de forma acelerada.",
      "causas": "Hongo biotrófico favorecido por rocíos matutinos, alternancia de días soleados y noches frescas con alta humedad atmosférica.",
      "prevencion": "Monitoreo fitosanitario desde el inicio de la floración. Elección de ecotipos tolerantes adaptados a los valles andinos.",
      "queHacer": "Tratamientos con azufre micronizado soluble o fungicidas protectores al detectar las primeras pústulas en las hojas inferiores.",
      "practicasEvitar": "No abusar del nitrógeno en la fertilización para evitar tejidos foliares demasiado tiernos.",
      "evitarRecurrencia": "Incorporar rastrojos con arado profundo y dejar reposar el suelo."
    },
    {
      "id": "enf_haba_pulgon_negro",
      "nombre": "Pulgón negro del haba",
      "nombreCientifico": "Aphis fabae",
      "cultivos": [
        "Haba"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Portal Frutícola (portalfruticola.com)",
      "severidad": "Media",
      "sintomas": "Colonias masivas de pulgones de color negro mate que colonizan de forma compacta los brotes terminales, flores y vainas jóvenes. Succión masiva de savia que detiene el crecimiento del tallo, deforma hojas y causa caída de flores. Presencia abundante de hormigas asociadas y fumagina negra.",
      "causas": "Insecto chupador altamente prolífico en temporadas templadas. Se dispersa rápidamente por formas aladas arrastradas por el viento.",
      "prevencion": "Despuntado manual o corte del ápice del tallo una vez cuajadas las vainas basales (elimina el sitio preferido de alimentación del pulgón). Conservación de mariquitas y crisopas.",
      "queHacer": "Lavados con jabón potásico al 2% dirigidos a las puntas de las plantas. Aplicación localizada de insecticidas aficidas selectivos antes de que las colonias invadan las vainas.",
      "practicasEvitar": "No retrasar el despunte del haba. Evitar aplicar insecticidas tóxicos para abejas durante la floración.",
      "evitarRecurrencia": "Eliminar malezas hospederas en los bordes de la parcela."
    },
    {
      "id": "enf_haba_gorgojo",
      "nombre": "Gorgojo del grano de haba",
      "nombreCientifico": "Bruchus rufimanus",
      "cultivos": [
        "Haba"
      ],
      "foto": "enfermedades/Bruchus rufimanus.jpg",
      "fotos": [
        "enfermedades/Bruchus rufimanus.jpg"
      ],
      "fuente": "Portal Frutícola (portalfruticola.com)",
      "severidad": "Alta",
      "sintomas": "Las hembras adultas ovipositan en las vainas verdes en formación. Las larvas recién nacidas perforan la pared de la vaina y penetran en el grano verde en desarrollo, donde completan su ciclo. Al madurar el grano seco, el escarabajo adulto corta un orificio circular perfecto ('ventana') en la piel de la semilla para emerger, arruinando su valor comercial y poder germinativo.",
      "causas": "Coleóptero que vuela activamente al campo durante la floración del haba atraído por el polen y flores.",
      "prevencion": "Empleo de semilla certificada limpia de orificios. Solarización o congelamiento de semillas almacenadas. Cosecha inmediata al secar la vaina para evitar que los gorgojos salgan a campo.",
      "queHacer": "Control del vuelo de adultos al inicio de floración antes de la oviposición en las vainas. Almacenamiento hermético de granos con ceniza vegetal o tierra de diatomeas.",
      "practicasEvitar": "No guardar semillas sin seleccionar ni abandonar habas caídas en el campo tras la trilla.",
      "evitarRecurrencia": "Limpieza y desinfección de depósitos y almacenes antes de la cosecha."
    },
    {
      "id": "enf_haba_mildiu",
      "nombre": "Mildiu del haba",
      "nombreCientifico": "Peronospora viciae",
      "cultivos": [
        "Haba"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Portal Frutícola (portalfruticola.com)",
      "severidad": "Media",
      "sintomas": "Manchas cloróticas amarillentas irregulares en el haz de las hojas, que en el envés se corresponden con una vellosidad densa o fieltro algodonoso de color gris-violáceo. Las hojas afectadas se deforman, se enrollan hacia abajo y caen.",
      "causas": "Oomiceto favorecido por temperaturas frescas (10°C a 16°C) y humedad relativa cercana al 100% (lluvias finas, neblinas densas).",
      "prevencion": "Evitar terrenos sombreados o con drenaje deficiente. Buena separación entre plantas.",
      "queHacer": "Tratamientos con fungicidas preventivos multisitio (cúpricos, mancozeb) ante alertas de neblinas persistentes.",
      "practicasEvitar": "No regar en días nublados de alta humedad ambiental.",
      "evitarRecurrencia": "Rotación con cultivos no leguminosos durante 2 temporadas."
    },
    {
      "id": "enf_maiz_cogollero_yara",
      "nombre": "Gusano cogollero del maíz",
      "nombreCientifico": "Spodoptera frugiperda",
      "cultivos": [
        "Maíz",
        "Choclo"
      ],
      "foto": "enfermedades/images.jpg",
      "fotos": [
        "enfermedades/images.jpg"
      ],
      "fuente": "Yara Perú (yara.com.pe)",
      "severidad": "Alta",
      "sintomas": "Oruga que barrena y destruye el cogollo o verticilo central de la planta. Provoca perforaciones simétricas grandes en las hojas en desarrollo y abundante excremento húmedo similar a aserrín grueso. En ataques severos destruye el punto de crecimiento ('meristemo apical'), impidiendo la formación de la espiga y mazorca.",
      "causas": "Plaga principal del maíz en el Perú. La polilla hembra oviposita masas de 100 a 200 huevos cubiertos de escamas en las hojas. Su ciclo se acelera con temperaturas cálidas (25°C a 32°C).",
      "prevencion": "Monitoreo semanal del 20% de las plantas desde la emergencia (V1 a V6). Siembra temprana y uniforme. Conservación de tijeretas (Doru taeniatum) y avispitas parasitoides (Chelonus insularis).",
      "queHacer": "Aplicaciones focalizadas dirigidas al embudo del cogollo con bioinsecticidas como Bacillus thuringiensis o extractos de neem. En alta presión, insecticidas del grupo diamidas o espinosinas en primeras etapas larvarias.",
      "practicasEvitar": "No aplicar cuando la oruga ya tiene más de 3 cm y está profundamente metida bajo el tapón de excrementos.",
      "evitarRecurrencia": "Eliminar malezas gramíneas hospederas y triturar rastrojos tras la cosecha."
    },
    {
      "id": "enf_maiz_cercospora_yara",
      "nombre": "Mancha foliar por Cercospora / Cercosporiosis del maíz",
      "nombreCientifico": "Cercospora zeae-maydis",
      "cultivos": [
        "Maíz",
        "Choclo"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Yara Perú (yara.com.pe)",
      "severidad": "Media",
      "sintomas": "Lesiones alargadas, angostas y estrictamente rectangulares delimitadas por las nervaduras laterales de la hoja. Comienzan con color verde pálido aceitoso y evolucionan a marrón-grisáceo. En ataques severos las manchas se unen, secando por completo las hojas y reduciendo drásticamente el llenado del grano.",
      "causas": "Hongo que sobrevive en rastrojos de maíz sobre el suelo. Activado por rocíos prolongados de más de 8 horas y temperaturas entre 22°C y 30°C.",
      "prevencion": "Rotación de cultivos con leguminosas (arveja, haba, frijol). Incorporación profunda de rastrojos para acelerar su degradación. Selección de híbridos y variedades tolerantes.",
      "queHacer": "Deshoje fitosanitario de hojas basales senescentes infectadas antes del espigado. Tratamientos fungicidas sistémicos (estrobilurinas + triazoles) entre floración femenina y llenado de grano.",
      "practicasEvitar": "No practicar monocultivo continuo de maíz sin rotación.",
      "evitarRecurrencia": "Eliminar el rastrojo infestado tras la cosecha y desinfectar el terreno."
    },
    {
      "id": "enf_maiz_roya_yara",
      "nombre": "Roya común del maíz",
      "nombreCientifico": "Puccinia sorghi",
      "cultivos": [
        "Maíz",
        "Choclo"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Yara Perú (yara.com.pe)",
      "severidad": "Media",
      "sintomas": "Pústulas pulverulentas alargadas o redondeadas de color marrón dorado a castaño herrumbroso distribuidas en ambas caras de las hojas. Al romperse la epidermis de la hoja liberan esporas anaranjadas. En etapas avanzadas las pústulas se tornan negras (teliosporas).",
      "causas": "Esporas transportadas por el viento a grandes distancias. Prolifera con temperaturas frescas a moderadas (16°C a 23°C) y humedad relativa alta (>95%).",
      "prevencion": "Uso de híbridos comerciales con resistencia genética. Nutrición equilibrada según planes de fertilización Yara (evitar exceso de nitrógeno sin potasio).",
      "queHacer": "Aplicación de fungicidas foliares al observar las primeras pústulas en las hojas medias antes de la floración.",
      "practicasEvitar": "Evitar siembras escalonadas tardías que reciban la carga de esporas de lotes vecinos ya maduros.",
      "evitarRecurrencia": "Eliminar malezas reservorio como Sorghum halepense (pasto Johnson)."
    },
    {
      "id": "enf_maiz_carbon_yara",
      "nombre": "Carbón común del maíz",
      "nombreCientifico": "Ustilago maydis",
      "cultivos": [
        "Maíz",
        "Choclo"
      ],
      "foto": "enfermedades/Carbón común del maíz.jpg",
      "fotos": [
        "enfermedades/Carbón común del maíz.jpg",
        "enfermedades/images (1).jpg"
      ],
      "fuente": "Yara Perú (yara.com.pe)",
      "severidad": "Media",
      "sintomas": "Formación de agallas o tumores hinchados y carnosos en mazorcas, tallos, hojas y espigas masculinas. Las agallas jóvenes están cubiertas por una membrana lisa de color blanco plateado. Al madurar, la membrana se rompe liberando una masa densa de polvo negro azabache (teliosporas).",
      "causas": "Hongo telúrico cuyas esporas penetran por heridas causadas por insectos (cogollero, barrenadores), granizadas o labores de cultivo.",
      "prevencion": "Control riguroso de insectos masticadores para no generar heridas de entrada. Fertilización balanceada recomendada por Yara (el exceso de nitrógeno aumenta la susceptibilidad).",
      "queHacer": "Retiro manual cuidadoso de agallas jóvenes antes de que revienten y liberen las esporas al suelo. Cortar y enterrar o quemar los tejidos afectados fuera de la parcela.",
      "practicasEvitar": "No romper ni dejar agallas negras maduras abiertas sobre el suelo de la chacra.",
      "evitarRecurrencia": "Rotación con papa, haba o arveja por al menos 2 años."
    },
    {
      "id": "enf_maiz_barrenador_yara",
      "nombre": "Barrenador del tallo del maíz",
      "nombreCientifico": "Diatraea saccharalis",
      "cultivos": [
        "Maíz",
        "Choclo"
      ],
      "foto": "enfermedades/Barrenador del tallo del maíz.jpeg",
      "fotos": [
        "enfermedades/Barrenador del tallo del maíz.jpeg"
      ],
      "fuente": "Yara Perú (yara.com.pe)",
      "severidad": "Alta",
      "sintomas": "Las orugas jóvenes raspan las hojas del cogollo y luego perforan el tallo, excavando galerías internas longitudinales. Se aprecian orificios en los entrenudos con expulsión de aserrín. Provoca acame o quiebre del tallo por el viento, marchitez de la parte superior ('corazón muerto') y mazorcas poco desarrolladas.",
      "causas": "Microlepidóptero cuyas larvas barrenan tallos gruesos de gramíneas.",
      "prevencion": "Destrucción de rastrojos y tocones de maíz tras la cosecha. Monitoreo de oviposiciones en el envés de las hojas.",
      "queHacer": "Liberación de parasitoides de huevos (Trichogramma) al detectar los primeros vuelos. Aplicaciones insecticidas tempranas antes de que la larva ingrese al interior del tallo.",
      "practicasEvitar": "No descuidar el control cuando las larvas aún están en las hojas, pues una vez dentro del tallo los químicos convencionales no tienen efecto.",
      "evitarRecurrencia": "Picar e incorporar rastrojos tras la cosecha para destruir larvas invernantes."
    },
    {
      "id": "enf_quinua_mildiu_portal",
      "nombre": "Mildiú velloso de la quinua",
      "nombreCientifico": "Peronospora variabilis",
      "cultivos": [
        "Quinua"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Portal Frutícola (portalfruticola.com)",
      "severidad": "Alta",
      "sintomas": "Manchas cloróticas angulares irregulares en la cara superior de las hojas, que según el ecotipo de quinua adquieren tonalidades amarillo brillante, anaranjado, rojizo o violáceo. En el envés se desarrolla un afelpamiento o vellosidad algodonosa gris violácea característica (esporangióforos). Ocasiona amarillamiento progresivo, defoliación masiva de hasta el 80% y severa disminución en el tamaño de la panoja y grano.",
      "causas": "Enfermedad más destructiva de la quinua en los Andes. Oomiceto transmitido por oosporas en la cascarilla (perigonio) de la semilla y restos de tallos. Muy activo con humedad relativa >85% y temperaturas entre 10°C a 18°C.",
      "prevencion": "Manual Técnico Portal Frutícola: Selección de ecotipos resistentes (Pasankalla, Amarilla de Maranganí o Blanca de Junín). Escarificado, lavado y desinfección preventiva de la semilla. Distanciamiento amplio entre surcos (50 a 60 cm) orientado a favor del viento para rápido secado del follaje.",
      "queHacer": "Aplicaciones preventivas con biofungicidas (Trichoderma, caldos minerales a bajas dosis como sulfocálcico al 0.5% o caldo bordelés al 0.5% para no causar fitotoxicidad en el follaje tierno). Monitoreo semanal desde la formación del cuarto par de hojas.",
      "practicasEvitar": "No sembrar en depresiones del terreno propensas a nieblas estancadas ni utilizar semilla de campos infectados.",
      "evitarRecurrencia": "Realizar barbecho profundo en época seca para exponer las esporas a la radiación solar."
    },
    {
      "id": "enf_quinua_kcona_portal",
      "nombre": "Polilla de la quinua (Kcona kcona)",
      "nombreCientifico": "Eurysacca melanocampta",
      "cultivos": [
        "Quinua"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Portal Frutícola (portalfruticola.com)",
      "severidad": "Alta",
      "sintomas": "Las larvas pequeñas de color verdoso o amarillento atacan las panojas e inflorescencias, tejiendo finos hilos de seda blanquecina que aglutinan los granos y glomérulos formando nidos. En el interior devoran los granos tiernos en estado lechoso y pastoso, dejando solo cascarillas vacías y abundantes deyecciones.",
      "causas": "Plaga insectil clave de la quinua andina. Las polillas adultas realizan vuelos crepusculares y depositan huevos en los brotes y panojas.",
      "prevencion": "Trampas de luz o trampas de agua con melaza para captura de polillas adultas. Aporque alto y deshierbes tempranos.",
      "queHacer": "Pulverizaciones dirigidas a la panoja con Bacillus thuringiensis (Bt) al inicio del cuajado de granos cuando las larvas son pequeñas y están expuestas.",
      "practicasEvitar": "No dejar rastrojos de panojas atacadas en el campo tras la cosecha.",
      "evitarRecurrencia": "Rotación con haba o arveja y limpieza de bordos de chacra."
    },
    {
      "id": "enf_frejol_antracnosis_inia",
      "nombre": "Antracnosis del frejol / frijol",
      "nombreCientifico": "Colletotrichum lindemuthianum",
      "cultivos": [
        "Frejoles",
        "Arvejas",
        "Haba"
      ],
      "foto": "enfermedades/Antracnosis de la arveja.jpg",
      "fotos": [
        "enfermedades/Antracnosis de la arveja.jpg"
      ],
      "fuente": "INIA Perú (inia.gob.pe)",
      "severidad": "Alta",
      "sintomas": "Lesiones necróticas deprimidas (cancros) de color pardo rojizo a negro en las nervaduras del envés de las hojas, tallos y vainas. En las vainas forma manchas cóncavas circulares con halo rojizo oscuro que penetran y pudren los granos.",
      "causas": "Hongo transmitido por semilla infectada y rastrojos; prolifera con humedad relativa superior a 90% y temperaturas frescas a templadas de 15°C a 22°C.",
      "prevencion": "Semilla certificada INIA libre del patógeno, rotación mínima de 2 años sin leguminosas, siembra en lomos o camellones altos para evitar encharcamientos.",
      "queHacer": "Manejo químico según INIA: Aplicaciones foliares con Azoxistrobina + Difenoconazol (15 a 20 ml por mochila de 20L) o Mancozeb 80 WP (40 a 50 g por mochila de 20L) al observar los primeros síntomas.",
      "tratamientoOrganico": "Caldo bordelés al 1% o aspersión foliar de Trichoderma harzianum (40 g en 20L de agua) de forma preventiva.",
      "practicasEvitar": "No transitar ni realizar labores culturales cuando el follaje del frejol esté mojado por rocío o lluvia para no diseminar las esporas.",
      "evitarRecurrencia": "Rotación estricta con maíz o cereales y destrucción inmediata de rastrojos de cosecha."
    },
    {
      "id": "enf_frejol_roya_inia",
      "nombre": "Roya del frejol / frijol",
      "nombreCientifico": "Uromyces appendiculatus",
      "cultivos": [
        "Frejoles"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "INIA Perú (Estación Experimental Santa Ana, Huancayo)",
      "severidad": "Alta",
      "sintomas": "Pequeñas pústulas circulares pulverulentas color marrón herrumbre en el envés de las hojas, rodeadas por un halo amarillento clorótico. Provoca amarilleo prematuro y defoliación severa.",
      "causas": "Favorecida por noches frescas y húmedas con rocío prolongado de más de 8 horas y días cálidos de 18°C a 25°C. Esporas dispersadas por el viento a grandes distancias.",
      "prevencion": "Uso de variedades mejoradas por el INIA con resistencia a roya (INIA 430, Gloriabamba), distanciamiento adecuado entre surcos (70 a 80 cm) para ventilación.",
      "queHacer": "Control fitosanitario INIA: Aplicar Tebuconazol 250 EW (Folicur): 15 a 20 ml por mochila de 20L; o Difenoconazol 250 EC (Score): 15 ml por mochila de 20L en rotación con Mancozeb.",
      "tratamientoOrganico": "Caldo sulfocálcico al 1.5% o extracto de cola de caballo (Equisetum) para inhibir la germinación de uredosporas.",
      "practicasEvitar": "Evitar densidades de siembra excesivas que acumulen humedad en el tercio inferior de la planta.",
      "evitarRecurrencia": "Eliminar rastrojos y sembrar en rotación con cultivos no leguminosos."
    },
    {
      "id": "enf_frejol_mancha_angular_inia",
      "nombre": "Mancha angular del frejol",
      "nombreCientifico": "Pseudocercospora griseola",
      "cultivos": [
        "Frejoles"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "INIA Perú (inia.gob.pe)",
      "severidad": "Media",
      "sintomas": "Manchas foliares poligonales o angulares bien delimitadas por las nervaduras secundarias, de color castaño rojizo a marrón grisáceo. En las vainas causa manchas circulares rojizas deprimidas.",
      "causas": "Hongo que sobrevive en semillas y rastrojos; se disemina con salpicaduras de lluvia y viento con temperaturas de 20°C a 24°C y rocíos prolongados.",
      "prevencion": "Desinfección preventiva de semilla, rotación de cultivos y control de malezas.",
      "queHacer": "Tratamiento recomendado por INIA: Clorotalonil 720 SC (30 a 40 ml por mochila de 20L) o Pyraclostrobin + Boscalid (20 g por mochila de 20L).",
      "tratamientoOrganico": "Aplicación preventiva de caldo bordelés al 0.75% o Bacillus subtilis.",
      "practicasEvitar": "Evitar regar por aspersión en horas de la tarde.",
      "evitarRecurrencia": "Enterrar rastrojos con arado profundo y rotar con maíz."
    },
    {
      "id": "enf_frejol_mosca_blanca",
      "nombre": "Mosca blanca del frejol",
      "nombreCientifico": "Bemisia tabaci / Trialeurodes vaporariorum",
      "cultivos": [
        "Frejoles",
        "Papa"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "SENASA Perú (senasa.gob.pe)",
      "severidad": "Alta",
      "sintomas": "Ninfas y adultos que succionan la savia del envés foliar, provocando clorosis y pérdida de vigor. Segregan melaza dulce sobre la que crece el hongo de la fumagina (hollín negro). Vector clave de virosis.",
      "causas": "Temperaturas cálidas y períodos secos prolongados que aceleran su ciclo biológico.",
      "prevencion": "Instalación de trampas adhesivas amarillas (20 a 30 por hectárea), monitoreo constante del envés de las hojas inferiores.",
      "queHacer": "Control técnico según SENASA: Acetamiprid 20 SP (10 a 15 g por mochila de 20L) o Spirotetramat (Movento 150 SC, 15 ml por mochila de 20L) dirigiendo el chorro al envés foliar.",
      "tratamientoOrganico": "Jabón potásico al 1.5% (150 ml en 20L de agua) + Aceite de neem (30 ml en 20L), o hongo entomopatógeno Beauveria bassiana.",
      "practicasEvitar": "No usar insecticidas piretroides repetitivos que eliminan los predadores naturales de la mosca blanca.",
      "evitarRecurrencia": "Eliminación de malezas hospederas en los bordes de la parcela."
    },
    {
      "id": "enf_quinua_qaca_inia",
      "nombre": "Q'aca o Mancha foliar de la quinua",
      "nombreCientifico": "Ascochyta hyalospora",
      "cultivos": [
        "Quinua"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "INIA Perú (Estación Experimental Illpa / Salcedo)",
      "severidad": "Media",
      "sintomas": "Manchas circulares u ovales en las hojas con centro blanquecino o ceniciento y bordes castaño oscuro muy definidos. En ataques severos las manchas se juntan, provocando quemadura foliar y caída prematura de hojas.",
      "causas": "Favorecida por lluvias intermitentes, alta humedad y temperaturas templadas de 12°C a 18°C.",
      "prevencion": "Siembra en densidades adecuadas (10 a 15 plantas por metro lineal), desinfección de semilla y eliminación de residuos de cosecha.",
      "queHacer": "Tratamiento fitosanitario INIA: Oxicloruro de cobre (40 a 50 g por mochila de 20L) o Difenoconazol 250 EC (15 ml por mochila de 20L) antes de que la infección alcance el tercio superior.",
      "tratamientoOrganico": "Caldo bordelés al 0.8% o Trichoderma sp. en aspersión foliar preventiva.",
      "practicasEvitar": "Evitar sembrar en terrenos bajos propensos a inundación o drenaje deficiente.",
      "evitarRecurrencia": "Rotación de cultivos por al menos 2 campañas sin quenopodiáceas."
    },
    {
      "id": "enf_quinua_phoma_inia",
      "nombre": "Phoma o Punta negra del tallo en quinua",
      "nombreCientifico": "Phoma exigua var. foveata",
      "cultivos": [
        "Quinua"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "INIA Perú (inia.gob.pe)",
      "severidad": "Alta",
      "sintomas": "Lesiones alargadas marrón oscuro a negro en tallos y ramas, de consistencia deprimida o aspecto chupado. La lesión estrangula el tallo, provocando el quebrado y secado prematuro de la panoja principal.",
      "causas": "Hongo oportunista favorecido por heridas mecánicas, heladas previas y alta humedad persistente en el tallo.",
      "prevencion": "Uso de variedades tolerantes (Kancolla, Blanca de Juli), aporque oportuno para dar soporte y evitar heridas basales.",
      "queHacer": "Manejo fitosanitario INIA: Aplicaciones preventivas con Carbendazim 500 SC (20 ml por mochila de 20L) o Mancozeb (40 g por mochila de 20L) dirigidas a la base y tallos.",
      "tratamientoOrganico": "Pasta cúprica al tallo o aspersión de sulfato de cobre pentahidratado con adherente orgánico.",
      "practicasEvitar": "No aporcar con suelo excesivamente húmedo ni realizar labores que dañen los tallos.",
      "evitarRecurrencia": "Recojo y quema de tallos y panojas afectadas tras la trilla."
    },
    {
      "id": "enf_papa_erwinia_pata_negra",
      "nombre": "Pata negra y pudrición blanda de la papa",
      "nombreCientifico": "Pectobacterium atrosepticum / Dickeya spp.",
      "cultivos": [
        "Papa"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Centro Internacional de la Papa (CIP) / SENASA",
      "severidad": "Crítica",
      "sintomas": "Ennegrecimiento brillante y pudrición húmeda fétida en la base del tallo (cuello) que sube desde el tubérculo semilla. La planta se marchita rápidamente, las hojas se enrollan hacia arriba y se secan. Los tubérculos en el suelo se licúan despidiendo un olor fétido característico.",
      "causas": "Bacteria transmitida por tubérculos infectados; prolifera con exceso de humedad en el suelo, riegos pesados y temperaturas de 15°C a 22°C.",
      "prevencion": "Tubérculo-semilla certificado libre de bacterias, surcos altos con excelente drenaje, no sembrar en campos con antecedentes recientes de pudrición blanda.",
      "queHacer": "Control fitosanitario CIP / SENASA: Aplicar Kasugamicina 2 SL (Kasumin): 25 a 30 ml por mochila de 20L dirigida a la base de las plantas sanas vecinas para detener el foco.",
      "tratamientoOrganico": "Aplicación al suelo de Bacillus subtilis (cepa QST 713: 40 a 50 ml en 20L) y caldo de ceniza.",
      "practicasEvitar": "No cortar la semilla de papa antes de la siembra sin desinfectar la cuchilla con hipoclorito de sodio al 1%. Nunca botar tubérculos podridos al canal de riego.",
      "evitarRecurrencia": "Rotación de 3 años con maíz o pastos y desinfección profunda de herramientas y costales."
    },
    {
      "id": "enf_papa_ralstonia_marchitez",
      "nombre": "Marchitez bacteriana de la papa",
      "nombreCientifico": "Ralstonia solanacearum",
      "cultivos": [
        "Papa",
        "Tomate"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Centro Internacional de la Papa (CIP) / INIA",
      "severidad": "Crítica",
      "sintomas": "Marchitez súbita y permanente de las plantas en días soleados sin cambio de color inicial. Al cortar transversalmente el tallo o el tubérculo se observa oscurecimiento del anillo vascular y salida de un exudado lechoso bacteriano al colocar el tallo en agua limpia (prueba de flujo).",
      "causas": "Bacteria que vive en el suelo y penetra por heridas radiculares o por nematodos; es favorecida por temperaturas templadas (18°C a 24°C) y suelos húmedos.",
      "prevencion": "Uso exclusivo de semilla básica certificada, desinfección rigurosa de maquinaria, evitar el paso de agua de riego desde lotes infectados.",
      "queHacer": "Manejo sanitario estricto: Arrancar de raíz las plantas enfermas junto con sus tubérculos y suelo circundante, colocarlas en sacos y quemarlas fuera del campo. Aplicar cal viva en el hoyo.",
      "tratamientoOrganico": "Biofumigación de suelos con mostaza o crucíferas antes de la siembra.",
      "practicasEvitar": "Nunca usar semilla de procedencia desconocida ni regar por gravedad desde campos con antecedentes de marchitez bacteriana.",
      "evitarRecurrencia": "Rotación mínima de 4 a 5 años sin solanáceas cultivando gramíneas."
    },
    {
      "id": "enf_maiz_mancha_asfalto",
      "nombre": "Complejo Mancha de asfalto del maíz",
      "nombreCientifico": "Phyllachora maydis / Monographella maydis",
      "cultivos": [
        "Maíz",
        "Choclo"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Yara Perú / INIA Perú",
      "severidad": "Alta",
      "sintomas": "Pequeños puntos negros circulares u ovales ligeramente elevados que parecen gotas de alquitrán o asfalto sobre las hojas. Posteriormente aparece un halo necrótico marrón que se une rápidamente, secando las hojas completas y frenando el llenado del choclo.",
      "causas": "Favorecido por períodos de alta humedad relativa (>85%), neblinas matinales frecuentes y temperaturas moderadas de 16°C a 22°C comunes en valles interandinos.",
      "prevencion": "Uso de variedades con buen comportamiento sanitario, nutrición balanceada evitando el exceso de nitrógeno y aportando potasio (YaraMila Complex), densidad de siembra moderada.",
      "queHacer": "Control fitosanitario recomendado por Yara / INIA: Aplicaciones foliares con Azoxistrobina + Ciproconazol (15 a 20 ml por mochila de 20L) o Pyraclostrobin + Epoxiconazol (20 ml por mochila de 20L) ante las primeras manchas.",
      "tratamientoOrganico": "Aplicación de sulfato de cobre pentahidratado con bioestimulantes de defensas vegetales (fosfitos).",
      "practicasEvitar": "Evitar sembrar en fechas tardías donde la floración coincida con el pico de lluvias y nieblas.",
      "evitarRecurrencia": "Manejo de rastrojos mediante arado profundo tras la cosecha."
    },
    {
      "id": "enf_haba_oidium",
      "nombre": "Oídium o Cenicilla del haba",
      "nombreCientifico": "Erysiphe pisi / Erysiphe polygoni",
      "cultivos": [
        "Haba",
        "Arvejas"
      ],
      "foto": "img/cultivos/hoja-enferma.svg",
      "fotos": [],
      "fuente": "Portal Frutícola / INIA Perú",
      "severidad": "Media",
      "sintomas": "Desarrollo de un polvillo blanco blanquecino pulverulento sobre ambas caras de las hojas, tallos y vainas tiernas. Las hojas afectadas amarillean, se deshidratan y caen anticipadamente.",
      "causas": "Favorecido por clima seco con alta radiación solar diurna (18°C a 26°C) y noches frías con rocío matinal. Común en épocas de estiaje o sequía.",
      "prevencion": "Riegos regulares para evitar estrés hídrico, distancias de siembra aireadas, eliminación de malezas hospederas.",
      "queHacer": "Control fitosanitario: Aplicación de Azufre micronizado 80 WP (40 a 50 g por mochila de 20L) o Penconazol 100 EC (Topas: 10 ml por mochila de 20L) al observar las primeras manchas blancas.",
      "tratamientoOrganico": "Bicarbonato de potasio al 0.5% (50 g en 20L de agua) + jabón potásico como adherente; o leche cruda de vaca al 10% en agua.",
      "practicasEvitar": "No aplicar azufre cuando la temperatura supere los 28°C para evitar fitotoxicidad o quemadura foliar.",
      "evitarRecurrencia": "Rotación de cultivos y labranza adecuada del terreno."
    }
  ],

  catalogo: [],
  usandoBase: true,
  unsubscribe: null,
  listeners: [],
  cropFilter: "todos",
  searchQuery: "",

  // Mapeo automático de fotografías de la carpeta /enfermedades por nombre de la plaga/patógeno
  
  // Fotos REALES de cada enfermedad del catálogo base (solo fotos que sí muestran esa enfermedad o plaga).
  // Las enfermedades con lista vacía todavía no tienen foto real: se agregan desde el panel de administrador
  // (Catálogo de Enfermedades > editar > subir fotos) o poniendo el archivo en /enfermedades y su nombre aquí.
  FOTO_SIN_IMAGEN: "img/cultivos/hoja-enferma.svg",
  fotosRealesBase: {
      "enf_papa_gota_corteva": [],
      "enf_papa_tizon_temprano_corteva": [],
      "enf_papa_gorgojo_corteva": [
          "enfermedades/Gusano blanco de la papa.png"
      ],
      "enf_papa_polilla_corteva": [],
      "enf_papa_rizoctonia_corteva": [
          "enfermedades/Rhizoctonia solani.jpg"
      ],
      "enf_arveja_minador_doctoragro": [
          "img/cultivos/arveja-mosca-minadora.png"
      ],
      "enf_arveja_prodiplosis_doctoragro": [
          "img/cultivos/arveja-dano-prodiplosis.png"
      ],
      "enf_arveja_gusanos_doctoragro": [
          "img/cultivos/arveja-dano-gusano.png"
      ],
      "enf_arveja_chupadera_doctoragro": [
          "img/cultivos/arveja-chupadera.png"
      ],
      "enf_arveja_botrytis_doctoragro": [
          "img/cultivos/arveja-botrytis.png"
      ],
      "enf_arveja_oidium_doctoragro": [],
      "enf_arveja_pulgon_doctoragro": [],
      "enf_arveja_antracnosis_doctoragro": [
          "enfermedades/Antracnosis de la arveja.jpg"
      ],
      "enf_haba_mancha_chocolate": [],
      "enf_haba_roya": [],
      "enf_haba_pulgon_negro": [],
      "enf_haba_gorgojo": [
          "enfermedades/Bruchus rufimanus.jpg"
      ],
      "enf_haba_mildiu": [],
      "enf_maiz_cogollero_yara": [
          "enfermedades/images.jpg"
      ],
      "enf_maiz_cercospora_yara": [],
      "enf_maiz_roya_yara": [],
      "enf_maiz_carbon_yara": [
          "enfermedades/Carbón común del maíz.jpg",
          "enfermedades/images (1).jpg"
      ],
      "enf_maiz_barrenador_yara": [
          "enfermedades/Barrenador del tallo del maíz.jpeg"
      ],
      "enf_quinua_mildiu_portal": [],
      "enf_quinua_kcona_portal": [],
      "enf_frejol_antracnosis_inia": [
          "enfermedades/Antracnosis de la arveja.jpg"
      ],
      "enf_frejol_roya_inia": [],
      "enf_frejol_mancha_angular_inia": [],
      "enf_frejol_mosca_blanca": [],
      "enf_quinua_qaca_inia": [],
      "enf_quinua_phoma_inia": [],
      "enf_papa_erwinia_pata_negra": [],
      "enf_papa_ralstonia_marchitez": [],
      "enf_maiz_mancha_asfalto": [],
      "enf_haba_oidium": []
  },
  fotosLocalesEnfermedades: {
    "barrenador": "enfermedades/Barrenador del tallo del maíz.jpeg",
    "diatraea": "enfermedades/Barrenador del tallo del maíz.jpeg",
    "bruchus": "enfermedades/Bruchus rufimanus.jpg",
    "gorgojo del grano de haba": "enfermedades/Bruchus rufimanus.jpg",
    "carbón común": "enfermedades/Carbón común del maíz.jpg",
    "carbon comun": "enfermedades/Carbón común del maíz.jpg",
    "ustilago": "enfermedades/Carbón común del maíz.jpg",
    "gusano blanco": "enfermedades/Gusano blanco de la papa.png",
    "gorgojo de los andes": "enfermedades/Gusano blanco de la papa.png",
    "premnotrypes": "enfermedades/Gusano blanco de la papa.png",
    "rhizoctonia": "enfermedades/Rhizoctonia solani.jpg",
    "rizoctonia": "enfermedades/Rhizoctonia solani.jpg",
    "costra negra": "enfermedades/Rhizoctonia solani.jpg",
    "chupadera fungosa": "enfermedades/Rhizoctonia solani.jpg",
    "antracnosis": "enfermedades/Antracnosis de la arveja.jpg",
    "ascochyta": "enfermedades/Antracnosis de la arveja.jpg"
  },

  init() {
    const eliminadas = window.AgroVidaStorage ? (window.AgroVidaStorage.get("enfermedades_eliminadas", []) || []) : [];
    const guardado = window.AgroVidaStorage ? window.AgroVidaStorage.get("enfermedades_catalogo", null) : null;

    if (Array.isArray(guardado) && guardado.length > 0) {
      // Filtrar enfermedades eliminadas y actualizar fotos reales si había SVGs
      this.catalogo = this.normalizar(guardado.filter((e) => !eliminadas.includes(e.id)));
      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set("enfermedades_catalogo", this.catalogo);
      }
      this.usandoBase = false;
    } else {
      const baseLimpia = this.catalogoBase.filter((e) => !eliminadas.includes(e.id));
      this.catalogo = this.normalizar(baseLimpia);
      this.usandoBase = true;
      if (window.AgroVidaStorage) {
        window.AgroVidaStorage.set("enfermedades_catalogo", this.catalogo);
      }
    }
    this.setupListeners();
    this.renderCards(this.catalogo);
    this.attach();
  },

  normalizar(lista) {
    // Una foto "del proyecto" es una ruta de archivo (img/..., enfermedades/...); las que sube el administrador son data: o https:
    const esRutaDelProyecto = (f) => typeof f === "string" && !/^(data:|https?:|blob:)/i.test(f);

    return lista.map((e) => {
      let fotoAsignada;
      let fotos;

      const verificadas = this.fotosRealesBase ? this.fotosRealesBase[e.id] : null;
      if (Array.isArray(verificadas)) {
        // Enfermedad del catálogo base: se descartan las fotos viejas del proyecto que no corresponden
        // (cebollas, ensaladas, hojas genéricas...) y se usan solo las fotos reales verificadas.
        // Las fotos que subió el administrador (data: / https:) siempre se conservan.
        const propias = [e.foto, ...(Array.isArray(e.fotos) ? e.fotos : [])]
          .filter((f) => f && typeof f === "string" && !esRutaDelProyecto(f));
        fotos = Array.from(new Set([...propias, ...verificadas]));
        fotoAsignada = fotos[0] || this.FOTO_SIN_IMAGEN;
      } else {
        // Enfermedad agregada por el administrador: se respeta lo que tenga
        fotoAsignada = e.foto || (Array.isArray(e.fotos) && e.fotos.length ? e.fotos[0] : null);

        // Solo buscar foto de respaldo si NO tiene foto o tiene un SVG / placeholder genérico
        if (!fotoAsignada || fotoAsignada.endsWith(".svg") || fotoAsignada === "") {
          const nombreNorm = (e.nombre || "").toLowerCase();
          const cientificoNorm = (e.nombreCientifico || "").toLowerCase();
          const idNorm = (e.id || "").toLowerCase();

          for (const [clave, ruta] of Object.entries(this.fotosLocalesEnfermedades || {})) {
            const cNorm = clave.toLowerCase();
            if (nombreNorm.includes(cNorm) || cientificoNorm.includes(cNorm) || idNorm.includes(cNorm) || cNorm.includes(nombreNorm)) {
              fotoAsignada = ruta;
              break;
            }
          }
        }

        fotos = Array.isArray(e.fotos) && e.fotos.length
          ? (fotoAsignada && !e.fotos.includes(fotoAsignada) ? [fotoAsignada, ...e.fotos] : e.fotos)
          : (fotoAsignada ? [fotoAsignada] : []);
      }

      return {
        ...e,
        cultivos: Array.isArray(e.cultivos) ? e.cultivos : [],
        nombreCientifico: e.nombreCientifico || "",
        sintomas: e.sintomas || "",
        causas: e.causas || "",
        prevencion: e.prevencion || "",
        queHacer: e.queHacer || "",
        practicasEvitar: e.practicasEvitar || "",
        evitarRecurrencia: e.evitarRecurrencia || "",
        fotos: fotos,
        foto: fotoAsignada || fotos[0] || this.FOTO_SIN_IMAGEN,
        severidad: e.severidad || "Media"
      };
    });
  },

  attach() {
    if (this.unsubscribe || !window.firestoreDb) return;
    this.unsubscribe = window.firestoreDb.collection("enfermedades_catalogo").onSnapshot(
      (snap) => {
        const eliminadas = window.AgroVidaStorage ? (window.AgroVidaStorage.get("enfermedades_eliminadas", []) || []) : [];
        const firestoreDocs = [];
        if (!snap.empty) {
          snap.forEach((d) => {
            if (!eliminadas.includes(d.id)) {
              firestoreDocs.push({ id: d.id, ...d.data() });
            }
          });
        }

        const map = new Map();
        // Inicializar con base no eliminada
        this.catalogoBase.forEach((b) => {
          if (!eliminadas.includes(b.id)) {
            map.set(b.id, { ...b });
          }
        });

        // Aplicar cambios o nuevas enfermedades de Firestore
        firestoreDocs.forEach((d) => {
          const base = map.get(d.id) || {};
          map.set(d.id, { ...base, ...d });
        });

        // Combinar con almacenamiento local para preservar cambios del admin
        const guardadoLocal = window.AgroVidaStorage ? window.AgroVidaStorage.get("enfermedades_catalogo", null) : null;
        if (Array.isArray(guardadoLocal)) {
          guardadoLocal.forEach((loc) => {
            if (!eliminadas.includes(loc.id)) {
              const current = map.get(loc.id) || {};
              map.set(loc.id, { ...current, ...loc });
            }
          });
        }

        this.catalogo = this.normalizar(Array.from(map.values()));
        this.catalogo.sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es"));
        this.usandoBase = firestoreDocs.length === 0;

        if (window.AgroVidaStorage) {
          window.AgroVidaStorage.set("enfermedades_catalogo", this.catalogo);
        }

        this.aplicarFiltros();
        if (window.AdminModule && typeof window.AdminModule.renderDiseasesTable === "function") {
          window.AdminModule.renderDiseasesTable();
        }
        this.listeners.forEach((fn) => fn());
      },
      (err) => {
        console.warn("Aviso Firestore catálogo (modo local activo):", err);
      }
    );
  },

  async syncBaseToFirestore() {
    if (!window.firestoreDb) return;
    try {
      const batch = window.firestoreDb.batch();
      this.normalizar(this.catalogoBase).forEach((e) => {
        const { id, ...resto } = e;
        batch.set(window.firestoreDb.collection("enfermedades_catalogo").doc(id), {
          ...resto,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      });
      await batch.commit();
      console.log("Catálogo completo de 25 enfermedades sincronizado en Firestore exitosamente.");
    } catch (e) {
      console.warn("Aviso sincronización Firestore:", e);
    }
  },

  detach() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  },

  onChange(fn) {
    this.listeners.push(fn);
  },

  setupListeners() {
    const searchInput = document.getElementById("input-buscar-enfermedad");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.aplicarFiltros();
      });
    }

    document.querySelectorAll(".chip-filtro-cultivo").forEach((chip) => {
      chip.addEventListener("click", (e) => {
        document.querySelectorAll(".chip-filtro-cultivo").forEach((c) => c.classList.remove("active"));
        e.currentTarget.classList.add("active");
        this.cropFilter = e.currentTarget.getAttribute("data-crop") || "todos";
        this.aplicarFiltros();
      });
    });
  },

  aplicarFiltros() {
    let lista = this.catalogo;
    const q = this.searchQuery;
    const crop = this.cropFilter;

    if (crop && crop !== "todos") {
      lista = lista.filter((enf) => enf.cultivos.some((c) => c.toLowerCase().includes(crop.toLowerCase())));
    }
    if (q) {
      lista = lista.filter(
        (enf) =>
          enf.nombre.toLowerCase().includes(q) ||
          enf.nombreCientifico.toLowerCase().includes(q) ||
          enf.sintomas.toLowerCase().includes(q) ||
          (enf.fuente && enf.fuente.toLowerCase().includes(q)) ||
          enf.cultivos.some((c) => c.toLowerCase().includes(q))
      );
    }
    this.renderCards(lista);
  },

  filterEnfermedades(query) {
    this.searchQuery = (query || "").toLowerCase().trim();
    this.aplicarFiltros();
  },

  filterByCrop(cropName) {
    this.cropFilter = cropName || "todos";
    this.aplicarFiltros();
  },

  esAdmin() {
    if (window.AuthModule && typeof window.AuthModule.isCurrentUserAdmin === "function") {
      return window.AuthModule.isCurrentUserAdmin();
    }
    if (window.AuthModule && window.AuthModule.isAdmin) return true;
    const user = window.AuthModule?.currentUser || (window.AgroVidaStorage ? window.AgroVidaStorage.get("current_user") : null);
    if (!user) return false;
    const email = (user.email || "").toLowerCase();
    return user.role === "admin" || email === "admin@agrovida.com" || email === "admin@gmail.com" || email === "admin123@agrovida.com" || email === "administrador@agrovida.pe";
  },

  detectarTipoPatogeno(enf) {
    const txt = ((enf.nombre || "") + " " + (enf.nombreCientifico || "") + " " + (enf.causas || "")).toLowerCase();
    if (/(insecto|gusano|gorgojo|polilla|minador|pulgón|pulgon|barrenador|mosquilla|caracha|bruchus|premnotrypes|diatraea|tecia|spodoptera|heliothis)/i.test(txt)) {
      return { tipoNombre: "Insectos", tipoClass: "tag-insecto" };
    }
    if (/(bacteria|bacteriosis|ralstonia|xanthomonas|erwinia|chancro bacteriano)/i.test(txt)) {
      return { tipoNombre: "Bacterias", tipoClass: "tag-bacteria" };
    }
    return { tipoNombre: "Hongos", tipoClass: "tag-hongo" };
  },

  renderCards(items) {
    const container = document.getElementById("enfermedades-cards-grid");
    if (!container) return;
    const esc = window.escapeHtml || ((s) => (s ? String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") : ""));
    const admin = this.esAdmin();

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-state-box full-width" style="grid-column: 1 / -1; text-align: center; padding: 40px 20px;">
          <span class="empty-icon" style="font-size: 2.5rem; display: block; margin-bottom: 10px;">🔍</span>
          <p style="color: #94a3b8; font-size: 1rem;">No se encontraron afecciones o plagas que coincidan con la búsqueda.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = items
      .map((enf) => {
        const tipo = this.detectarTipoPatogeno(enf);
        const snippet = enf.sintomas
          ? (enf.sintomas.length > 95 ? enf.sintomas.substring(0, 92) + "..." : enf.sintomas)
          : "Información técnica y guía de prevención.";

        return `
          <div class="disease-card-compact" data-id="${esc(enf.id)}">
            <img src="${esc(enf.foto)}" alt="${esc(enf.nombre)}" class="disease-card-thumb-compact" onerror="this.src='img/cultivos/hoja-enferma.svg'">
            <div class="disease-card-info-compact">
              <h3 class="disease-card-title-compact">${esc(enf.nombre)}</h3>
              ${enf.nombreCientifico ? `<p class="disease-card-scientific"><em>${esc(enf.nombreCientifico)}</em></p>` : ""}
              <div class="disease-card-pills-row">
                ${enf.cultivos.map((c) => `<span class="pill-crop-tag">🍃 ${esc(c)}</span>`).join("")}
                <span class="pill-type-tag ${tipo.tipoClass}">⚠️ ${tipo.tipoNombre}</span>
              </div>
              <p class="disease-card-snippet">${esc(snippet)}</p>
            </div>
            <div class="disease-card-actions-compact">
              <button class="btn-ver-detalles-pill" onclick="EnfermedadesModule.openDetailModal('${esc(enf.id)}')">
                🔍 Ver detalles
              </button>
              ${admin ? `
                <div class="admin-disease-actions" style="display: flex; gap: 6px; margin-top: 8px;">
                  <button class="btn btn-sm btn-outline" style="font-size: 0.72rem; padding: 4px 8px; border-radius: 6px;" title="Cambiar foto con enlace de Google o archivo" onclick="EnfermedadesModule.openChangeImageModal('${esc(enf.id)}')">
                    🖼️ Foto
                  </button>
                  <button class="btn btn-sm btn-danger" style="font-size: 0.72rem; padding: 4px 8px; border-radius: 6px;" title="Eliminar del catálogo oficial" onclick="EnfermedadesModule.deleteDisease('${esc(enf.id)}')">
                    🗑️ Borrar
                  </button>
                </div>
              ` : ""}
            </div>
          </div>
        `;
      })
      .join("");
  },

  openDetailModal(id) {
    const enf = this.catalogo.find((e) => e.id === id);
    if (!enf) return;
    const esc = window.escapeHtml || ((s) => s || "");
    const $ = (elId) => document.getElementById(elId);

    if ($("enf-modal-nombre")) $("enf-modal-nombre").textContent = enf.nombre;
    if ($("enf-modal-cientifico")) $("enf-modal-cientifico").textContent = enf.nombreCientifico || "";
    if ($("enf-modal-foto")) {
      $("enf-modal-foto").src = enf.foto || "img/cultivos/hoja-enferma.svg";
      $("enf-modal-foto").onerror = () => { $("enf-modal-foto").src = "img/cultivos/hoja-enferma.svg"; };
    }
    if ($("enf-modal-fuente")) {
      $("enf-modal-fuente").textContent = enf.fuente ? `📚 Fuente: ${enf.fuente}` : "📚 Guía Oficial AgroVida";
    }
    if ($("enf-modal-resumen")) {
      $("enf-modal-resumen").textContent = `Nivel de severidad: ${enf.severidad || "Moderada"} · Cultivos sensibles: ${enf.cultivos.join(", ")}`;
    }

    const pillsContainer = $("enf-modal-pills");
    if (pillsContainer) {
      const tipo = this.detectarTipoPatogeno(enf);
      pillsContainer.innerHTML = `
        ${enf.cultivos.map((c) => `<span class="pill-crop-tag">🍃 ${esc(c)}</span>`).join("")}
        <span class="pill-type-tag ${tipo.tipoClass}">⚠️ ${tipo.tipoNombre}</span>
        <span class="status-badge ${enf.severidad === 'Alta' ? 'badge-danger' : 'badge-warning'}">Severidad: ${esc(enf.severidad || 'Media')}</span>
      `;
    }

    if ($("enf-modal-sintomas")) $("enf-modal-sintomas").textContent = enf.sintomas || "No registrado.";
    if ($("enf-modal-causas")) $("enf-modal-causas").textContent = enf.causas || "No registrado.";
    if ($("enf-modal-prevencion")) $("enf-modal-prevencion").textContent = enf.prevencion || "No registrado.";
    if ($("enf-modal-quehacer")) $("enf-modal-quehacer").textContent = enf.queHacer || "No registrado.";
    if ($("enf-modal-evitar")) $("enf-modal-evitar").textContent = enf.practicasEvitar || "No abandonar rastrojos infectados en el terreno.";

    const btnCalc = $("btn-calcular-dosis-desde-enfermedad");
    if (btnCalc) {
      btnCalc.onclick = () => {
        if (window.App && typeof window.App.closeModal === "function") {
          window.App.closeModal("modal-enfermedad-detalle");
        }
        if (window.HerramientasAgro && typeof window.HerramientasAgro.prepararDosisPorDiagnostico === "function") {
          window.HerramientasAgro.prepararDosisPorDiagnostico(
            enf.nombre,
            enf.cultivos && enf.cultivos.length > 0 ? enf.cultivos[0] : "Papa",
            enf.queHacer,
            enf.foto
          );
        }
      };
    }

    if (window.App && typeof window.App.openModal === "function") {
      window.App.openModal("modal-enfermedad-detalle");
    } else {
      const modal = $("modal-enfermedad-detalle");
      if (modal) modal.classList.add("modal-open");
    }
  },

  openChangeImageModal(id) {
    if (!this.esAdmin()) {
      alert("⚠️ Acción restringida: Solo el Administrador puede cambiar fotografías del catálogo oficial.");
      return;
    }
    const enf = this.catalogo.find((e) => e.id === id);
    if (!enf) return;
    const $ = (elId) => document.getElementById(elId);

    this.currentEditingId = id;
    if ($("admin-cambiar-img-enf-nombre")) $("admin-cambiar-img-enf-nombre").textContent = enf.nombre;
    const preview = $("admin-cambiar-img-preview");
    if (preview) {
      preview.src = enf.foto || "img/cultivos/hoja-enferma.svg";
    }

    const inputUrl = $("admin-cambiar-img-url");
    const inputFile = $("admin-cambiar-img-file");
    const errBox = $("admin-cambiar-img-error");
    if (inputUrl) inputUrl.value = "";
    if (inputFile) inputFile.value = "";
    if (errBox) { errBox.style.display = "none"; errBox.textContent = ""; }

    // Vista previa dinámica por enlace de Google / web
    if (inputUrl) {
      inputUrl.oninput = (e) => {
        const url = (e.target.value || "").trim();
        if (url && (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:"))) {
          if (preview) {
            preview.src = url;
            preview.onerror = () => {
              if (errBox) {
                errBox.style.display = "block";
                errBox.textContent = "El enlace no parece ser una imagen válida o tiene bloqueo CORS.";
              }
            };
            preview.onload = () => {
              if (errBox) errBox.style.display = "none";
            };
          }
        }
      };
    }

    // Vista previa dinámica por archivo seleccionado
    if (inputFile) {
      inputFile.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            if (preview) preview.src = evt.target.result;
            if (inputUrl) inputUrl.value = "";
          };
          reader.readAsDataURL(file);
        }
      };
    }

    // Botón Guardar
    const btnGuardar = $("btn-admin-guardar-imagen-enf");
    if (btnGuardar) {
      btnGuardar.onclick = async () => {
        const newSrc = preview ? preview.src : "";
        if (!newSrc || newSrc.includes("hoja-enferma.svg")) {
          if (errBox) {
            errBox.style.display = "block";
            errBox.textContent = "Por favor ingresa un enlace de Google o selecciona un archivo.";
          }
          return;
        }
        await this.saveDiseaseImage(id, newSrc);
        if (window.App && typeof window.App.closeModal === "function") {
          window.App.closeModal("modal-cambiar-imagen-enfermedad");
        }
      };
    }

    if (window.App && typeof window.App.openModal === "function") {
      window.App.openModal("modal-cambiar-imagen-enfermedad");
    } else {
      const modal = $("modal-cambiar-imagen-enfermedad");
      if (modal) modal.classList.add("modal-open");
    }
  },

  async saveDiseaseImage(id, newImageSrc) {
    const enf = this.catalogo.find((e) => e.id === id);
    if (!enf) return;

    enf.foto = newImageSrc;
    const baseItem = this.catalogoBase.find((e) => e.id === id);
    if (baseItem) baseItem.foto = newImageSrc;

    // Asegurar que no esté marcada como eliminada
    const eliminadas = window.AgroVidaStorage ? (window.AgroVidaStorage.get("enfermedades_eliminadas", []) || []) : [];
    if (eliminadas.includes(id)) {
      const idx = eliminadas.indexOf(id);
      eliminadas.splice(idx, 1);
      if (window.AgroVidaStorage) window.AgroVidaStorage.set("enfermedades_eliminadas", eliminadas);
    }

    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("enfermedades_catalogo", this.catalogo);
    }

    if (window.firestoreDb) {
      try {
        await window.firestoreDb.collection("enfermedades_catalogo").doc(id).set({
          foto: newImageSrc,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        console.log(`Foto de ${enf.nombre} guardada en Firestore.`);
      } catch (err) {
        console.warn("Aviso guardado Firestore imagen:", err);
      }
    }

    this.aplicarFiltros();
    if (window.AdminModule && typeof window.AdminModule.renderDiseasesTable === "function") {
      window.AdminModule.renderDiseasesTable();
    }
    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification(`🖼️ Fotografía de "${enf.nombre}" actualizada exitosamente.`, "success");
    }
  },

  async deleteDisease(id) {
    if (!this.esAdmin()) {
      alert("⚠️ Acción restringida: Solo el Administrador puede eliminar afecciones del catálogo oficial.");
      return;
    }
    const enf = this.catalogo.find((e) => e.id === id);
    if (!enf) return;

    if (!confirm(`¿Estás seguro de que deseas eliminar permanentemente "${enf.nombre}" del catálogo oficial?\n\nEsta acción solo la puede realizar el Administrador.`)) {
      return;
    }

    // Registrar en eliminadas para evitar que se resucite
    const eliminadas = window.AgroVidaStorage ? (window.AgroVidaStorage.get("enfermedades_eliminadas", []) || []) : [];
    if (!eliminadas.includes(id)) {
      eliminadas.push(id);
      if (window.AgroVidaStorage) window.AgroVidaStorage.set("enfermedades_eliminadas", eliminadas);
    }

    this.catalogo = this.catalogo.filter((e) => e.id !== id);
    this.catalogoBase = this.catalogoBase.filter((e) => e.id !== id);

    if (window.AgroVidaStorage) {
      window.AgroVidaStorage.set("enfermedades_catalogo", this.catalogo);
    }

    if (window.firestoreDb) {
      try {
        await window.firestoreDb.collection("enfermedades_catalogo").doc(id).delete();
        console.log(`Enfermedad ${id} eliminada de Firestore.`);
      } catch (err) {
        console.warn("Aviso eliminación Firestore:", err);
      }
    }

    this.aplicarFiltros();
    if (window.AdminModule && typeof window.AdminModule.renderDiseasesTable === "function") {
      window.AdminModule.renderDiseasesTable();
    }
    if (window.App && typeof window.App.showNotification === "function") {
      window.App.showNotification(`🗑️ Enfermedad "${enf.nombre}" eliminada del catálogo oficial.`, "warning");
    }
  }
};

window.EnfermedadesModule = EnfermedadesModule;
