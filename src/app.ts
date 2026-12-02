(function(){
'use strict';
if (typeof THREE === 'undefined') { document.getElementById('fallback').hidden = false; return; }

var $ = function(s){ return document.querySelector(s); };
var app=$('#app'), canvas=$('#c'), labelsEl=$('#labels'), chipsEl=$('#chips'), topEl=$('#top'),
    panel=$('#panel'), tip=$('#tip'), hint=$('#hint'), intro=$('#intro');

/* ------------------------------------------------------------------ data */
/** One part of the nervous system, as listed in "Choose a part". Kinds add their own extra fields. */
interface Region {
  id: string; kind: string; name: string; short: string; color: string;
  mode?: string; group?: string; where?: string; summary?: string; funcs?: string[]; damage?: string; fact?: string;
  view?: { az: number; el: number }; zoom?: number; at?: number[]; badge?: string; rel?: string[];
  /** filled in when the 3D models are built */
  meshes?: any[];
  [extra: string]: any;
}
var REGIONS: Region[] = [
 {id:'prefrontal',kind:'cortex',name:'Prefrontal Cortex',short:'Prefrontal',color:'#4f8df7',
  where:'Front tip of the frontal lobe, right behind the forehead',
  summary:'The brain\u2019s executive center. It helps you set goals, focus your attention, control impulses and weigh choices before you act.',
  funcs:['Planning, reasoning and decision-making','Self-control and resisting impulses','Personality and social behavior','Working memory, holding things in mind','Keeping attention on what matters'],
  damage:'Can change personality and judgment and make planning, focus or impulse control difficult.',
  fact:'In 1848 railroad worker Phineas Gage survived an iron rod passing through his frontal lobe. Reports say his personality changed markedly, one of the first clues to what this region does.',
  view:{az:70,el:15}},
 {id:'premotor',kind:'cortex',name:'Premotor Cortex',short:'Premotor',color:'#8b7cf6',
  where:'Middle of the frontal lobe, just in front of the motor cortex',
  summary:'Plans and sequences your movements before the motor cortex carries them out. It also helps you guide movement using what you see and hear.',
  funcs:['Planning sequences of movement','Guiding movement with sights and sounds','Preparing the body to move','Learning movements by watching others'],
  damage:'Can make it hard to carry out smooth, multi-step movements even though the muscles are strong, a problem called apraxia.',
  fact:'Premotor areas switch on even when you only imagine a movement, which is why mentally rehearsing a piano piece really does train you.',
  view:{az:40,el:42}},
 {id:'motor',kind:'cortex',name:'Motor Cortex',short:'Motor',color:'#f5a30b',
  where:'Strip at the back of the frontal lobe, just ahead of the central groove',
  summary:'Sends the commands that move your muscles on purpose. Each part of the strip controls a different body part, forming a map of the body.',
  funcs:['Voluntary movement','Fine control of fingers, lips and tongue','The left side controls the right side of the body, and the right controls the left'],
  damage:'Often causes weakness or paralysis on the opposite side of the body, as can happen after a stroke.',
  fact:'Your hands and face take up far more motor cortex than your whole back or legs, because precise movement needs more brain cells than raw strength.',
  view:{az:15,el:60}},
 {id:'sensory',kind:'cortex',name:'Sensory Cortex',short:'Sensory',color:'#ee5f9d',
  where:'Strip at the front of the parietal lobe, just behind the central groove',
  summary:'Receives touch, pressure, pain, temperature and body-position signals from the opposite side of your body, and keeps its own map of the body.',
  funcs:['Touch and pressure','Pain and temperature','Sense of where your limbs are without looking'],
  damage:'Can cause numbness or loss of feeling, and trouble recognizing objects by touch alone.',
  fact:'Fingertips and lips have huge areas of sensory cortex, which is why they are so sensitive compared with your back.',
  view:{az:-5,el:58}},
 {id:'parietal',kind:'cortex',name:'Parietal Lobe',short:'Parietal',color:'#2fbf88',
  where:'Top and back-middle of the brain',
  summary:'Combines your senses into one picture of where your body is and how it relates to the space around you. It also helps with attention, reading and math.',
  funcs:['Spatial awareness and finding your way','Combining information from different senses','Hand-eye coordination','Attention to the world around you','Math and reading skills (mostly the left side)'],
  damage:'Damage on the right side can make a person ignore the left half of their world. Other effects include trouble with directions, drawing or dressing.',
  fact:'After some right-side damage, people may eat only the food on the right half of their plate without noticing anything is missing.',
  view:{az:-30,el:42}},
 {id:'occipital',kind:'cortex',name:'Occipital Lobe',short:'Occipital',color:'#c05cdb',
  where:'Back of the head',
  summary:'The visual center. It turns the signals sent by your eyes into the things you see: edges, colors, motion and shapes.',
  funcs:['Receives visual signals from the eyes','Detects edges, color and movement','Passes information forward so you can recognize faces and objects'],
  damage:'Can cause blind spots or even blindness while the eyes themselves are healthy.',
  fact:'Each side of the occipital lobe handles the opposite half of what you see, so the left lobe processes the right half of your view.',
  view:{az:-75,el:12}},
 {id:'temporal',kind:'cortex',name:'Temporal Lobe',short:'Temporal',color:'#f2674b',
  where:'Sides of the brain, above the ears',
  summary:'Handles hearing, understanding language, and recognizing faces and objects. It surrounds the hippocampus and amygdala, which help with memory and emotion.',
  funcs:['Hearing and music','Understanding speech','Recognizing faces and objects','Helping store long-term memories'],
  damage:'Can cause trouble understanding speech, difficulty recognizing faces, memory problems, and in some people seizures.',
  fact:'In the mid-1900s surgeon Wilder Penfield gently stimulated the temporal lobes of awake patients. Some described vivid, memory-like experiences such as hearing a familiar song.',
  view:{az:15,el:-8}},
 {id:'auditory',kind:'cortex',name:'Auditory Cortex',short:'Auditory cortex',color:'#ffd166',
  where:'Upper edge of the temporal lobe, tucked along the lateral groove',
  summary:'The first stop in the cortex for sound. It sorts what you hear by pitch and loudness and passes it on for recognizing words, music and voices.',
  funcs:['Detecting pitch and loudness','Working out where a sound came from','Recognizing the sounds of speech and music'],
  damage:'Can make it hard to recognize sounds or words even though the ears work. Damage to both sides is rare but can cause cortical deafness.',
  fact:'Sounds are laid out across this strip by pitch, a bit like piano keys, from low tones at one end to high tones at the other.',
  view:{az:8,el:2}},
 {id:'broca',kind:'cortex',name:'Broca\u2019s Area',short:'Broca\u2019s area',color:'#1fd1e0',
  where:'Lower side of the frontal lobe, on the left in most people',
  badge:'Usually on the left side. The view turns to show it.',
  summary:'Helps turn thoughts into spoken and written words, handling grammar and the timing of speech. It works closely with the motor areas that move your lips and tongue.',
  funcs:['Forming words and sentences','Grammar and sentence structure','Coordinating the muscles used for speech'],
  damage:'Causes Broca\u2019s aphasia: the person understands language well but speaks slowly and with effort, often in short phrases.',
  fact:'It is named for French physician Paul Broca. In 1861 he studied a patient who could understand speech but could only say one syllable, \u201ctan.\u201d',
  view:{az:55,el:12}},
 {id:'wernicke',kind:'cortex',name:'Wernicke\u2019s Area',short:'Wernicke\u2019s area',color:'#b8e04a',
  where:'Where the temporal and parietal lobes meet, on the left in most people',
  badge:'Usually on the left side. The view turns to show it.',
  summary:'Helps you understand spoken and written language and choose words that carry meaning. It connects to Broca\u2019s area so that what you say makes sense.',
  funcs:['Understanding spoken and written words','Choosing words with the right meaning','Linking comprehension to speech'],
  damage:'Causes Wernicke\u2019s aphasia: speech flows smoothly but the words may not make sense, and understanding others is difficult.',
  fact:'Karl Wernicke described it in 1874. It is nearly the opposite of Broca\u2019s problem: smooth, confident speech that does not make sense.',
  view:{az:-55,el:15}},
 {id:'cerebellum',kind:'mesh',name:'Cerebellum',short:'Cerebellum',color:'#27bfcc',
  where:'Lower back of the brain, under the occipital lobes',
  summary:'Fine-tunes your movements, balance and coordination. The name means \u201clittle brain,\u201d and it holds most of the brain\u2019s nerve cells in a small space.',
  funcs:['Balance and posture','Smooth, well-timed, coordinated movement','Learning physical skills like riding a bike','Helps with timing, attention and language'],
  damage:'Can cause clumsy or shaky movement, an unsteady walk and slurred speech.',
  fact:'It makes up only about a tenth of the brain\u2019s volume, yet it contains the majority of its neurons.',
  view:{az:-55,el:-22}},
 {id:'midbrain',kind:'mesh',name:'Midbrain',short:'Midbrain',color:'#e8b86e',
  where:'Top of the brainstem, mostly hidden under the cerebrum',
  badge:'Mostly hidden. Switch on X-ray to see it clearly.',
  summary:'Controls eye movements and reflexes to sudden sights and sounds. It also contains cells that make dopamine, which helps movement run smoothly and drives motivation.',
  funcs:['Eye movements and pupil reflexes','Startle and orienting to sudden sights and sounds','Dopamine cells that support smooth movement','Staying alert'],
  damage:'Can cause eye-movement problems. Loss of dopamine cells here is the cause of Parkinson\u2019s disease.',
  fact:'A part of the midbrain called the substantia nigra means \u201cblack substance,\u201d named for its dark pigment.',
  view:{az:30,el:-12}, zoom:0.8},
 {id:'pons',kind:'mesh',name:'Pons',short:'Pons',color:'#d98e5a',
  where:'Rounded bulge in the middle of the brainstem',
  summary:'A bridge that carries messages between the upper brain and the cerebellum. It also helps set the rhythm of breathing and controls chewing, facial movement and parts of sleep.',
  funcs:['Relaying signals to the cerebellum','Breathing rhythm','Chewing and facial expressions','Helping regulate sleep and dreaming'],
  damage:'Can cause facial weakness or double vision. A severe stroke here can cause locked-in syndrome, where the person is awake and aware but can only move their eyes.',
  fact:'\u201cPons\u201d is the Latin word for bridge.',
  view:{az:30,el:-8}, zoom:0.8},
 {id:'medulla',kind:'mesh',name:'Medulla',short:'Medulla',color:'#b9714f',
  where:'Lowest part of the brainstem, joining the spinal cord',
  summary:'Runs the automatic reflexes that keep you alive: heartbeat, blood pressure, breathing, swallowing and coughing. Most movement pathways cross from one side to the other here.',
  funcs:['Heart rate and blood pressure','Breathing control','Swallowing, coughing and sneezing','Crossing of pathways between the brain and body'],
  damage:'Very serious, because it can disrupt breathing and heartbeat as well as movement and feeling.',
  fact:'The crossing of pathways here is why the left side of your brain controls the right side of your body.',
  view:{az:30,el:-25}, zoom:0.8},
 {id:'thalamus',kind:'deep',name:'Thalamus',short:'Thalamus',color:'#ffd43b',
  where:'Deep in the center, resting on top of the brainstem',
  summary:'The brain\u2019s relay station. Nearly all sensory information stops here and is passed on to the right part of the cortex. It also helps regulate sleep and alertness.',
  funcs:['Relays sight, hearing, touch and taste to the cortex','Helps regulate sleep and wakefulness','Filters what gets your attention'],
  damage:'Can cause loss of sensation, changes in alertness and attention, memory trouble, and sometimes lasting pain.',
  fact:'Smell is the one major sense that mostly skips the thalamus. The word comes from a Greek word meaning \u201cinner chamber.\u201d',
  view:{az:40,el:20}},
 {id:'hypothalamus',kind:'deep',name:'Hypothalamus',short:'Hypothalamus',color:'#ff8a5b',
  where:'Small area just below the thalamus',
  summary:'The body\u2019s control center and thermostat. It keeps your temperature, hunger, thirst and daily sleep rhythm in balance and directs the pituitary gland.',
  funcs:['Body temperature','Hunger and thirst','The body clock that sets your sleep and waking','Directing hormones through the pituitary','Stress and emotional responses'],
  damage:'Can disturb temperature control, appetite, thirst, sleep and hormone levels.',
  fact:'It is only about the size of an almond, yet it helps keep nearly every system in your body steady.',
  view:{az:45,el:10}, zoom:0.75},
 {id:'pituitary',kind:'deep',name:'Pituitary Gland',short:'Pituitary',color:'#7bd88f',
  where:'Pea-sized gland hanging below the hypothalamus',
  summary:'Often called the master gland. It releases hormones that influence growth, metabolism, stress, reproduction and the body\u2019s water balance, guided by the hypothalamus.',
  funcs:['Growth hormone','Signals to the thyroid and adrenal glands','Reproductive hormones','Water balance'],
  damage:'Can cause problems with growth, energy, fertility or fluid balance. Most pituitary tumors are not cancerous but can disturb hormones.',
  fact:'It is about the size of a pea and rests in a small bony hollow behind your nose.',
  view:{az:55,el:-10}, zoom:0.7},
 {id:'basal',kind:'deep',name:'Basal Ganglia',short:'Basal ganglia',color:'#9b8cff',
  where:'Clusters deep inside each hemisphere, beside the thalamus',
  summary:'Help you start the movements you want and hold back the ones you do not. They also build habits and are involved in reward and motivation. The model shows the caudate arch and the oval putamen.',
  funcs:['Starting and smoothing movement','Forming habits and routines','Reward and motivation'],
  damage:'Problems here appear in Parkinson\u2019s disease (tremor and slow movement) and Huntington\u2019s disease (uncontrolled movements).',
  fact:'Once a routine like tying your shoes is learned, circuits here take over so you can do it without thinking.',
  view:{az:35,el:25}},
 {id:'snigra',kind:'deep',name:'Substantia Nigra',short:'Substantia nigra',color:'#5b4a44',
  where:'Two dark bands deep in the midbrain',
  summary:'Its nerve cells make dopamine and send it to the basal ganglia, which helps you start movements and keep them smooth. The cells hold a dark pigment that gives the area its name.',
  funcs:['Makes dopamine for movement control','Helps you learn movement habits','Works with nearby areas on reward and motivation'],
  damage:'Losing these cells causes Parkinson\u2019s disease: tremor, slowness, stiffness and balance problems.',
  fact:'Substantia nigra is Latin for \u201cblack substance.\u201d Its cells are dark because they contain a pigment called neuromelanin.',
  view:{az:35,el:-5}, zoom:0.7},
 {id:'hippocampus',kind:'deep',name:'Hippocampus',short:'Hippocampus',color:'#5ec8ff',
  where:'Seahorse-shaped structure inside each temporal lobe',
  summary:'Essential for turning today\u2019s experiences into lasting memories, and for building your mental map of places.',
  funcs:['Forming new long-term memories','Spatial memory and navigation','Linking memories to where and when they happened'],
  damage:'Can make it very hard to form new memories. It is one of the first areas affected in Alzheimer\u2019s disease.',
  fact:'Patient H.M. had most of both hippocampi and nearby tissue removed in 1953 to treat seizures. He could no longer form new lasting memories, yet he could still learn new physical skills.',
  view:{az:20,el:-5}},
 {id:'amygdala',kind:'deep',name:'Amygdala',short:'Amygdala',color:'#ff4d6d',
  where:'Almond-shaped cluster in front of the hippocampus',
  summary:'Spots things that matter emotionally, especially possible danger, and triggers the fight-or-flight response. It also helps tag memories with feeling.',
  funcs:['Detecting threats and fear','Attaching emotion to memories','Reading emotions in faces','Starting the fight-or-flight alarm'],
  damage:'Can reduce fear responses and make reading other people\u2019s emotions harder.',
  fact:'A well-studied patient with amygdala damage, known as S.M., showed almost no fear even around snakes and spiders.',
  view:{az:35,el:5}},
 {id:'cingulate',kind:'deep',name:'Cingulate Cortex',short:'Cingulate',color:'#ff7eb6',
  where:'Arch of cortex on the inner surface, wrapped over the corpus callosum',
  summary:'Links emotion, attention and motivation. It helps you notice mistakes and conflicts, and it adds the unpleasant feeling to pain.',
  funcs:['Processing emotion','Attention and noticing errors','The unpleasantness of pain','Motivation and drive'],
  damage:'Can cause apathy and low motivation, and trouble with attention and emotional control.',
  fact:'The name comes from the Latin word for belt, because it wraps around the corpus callosum like a belt.',
  view:{az:15,el:25}},
 {id:'insula',kind:'deep',name:'Insula',short:'Insula',color:'#ffa94d',
  where:'Folded deep inside the lateral groove, under the frontal and temporal lobes',
  summary:'Tracks the state of your body from the inside, such as heartbeat, hunger and gut feelings. It is also involved in taste, pain, empathy and disgust.',
  funcs:['Taste','Sensing your own heartbeat, hunger and breathing','Pain and empathy','Feelings of disgust'],
  damage:'Can change taste, pain perception and the ability to recognize emotions in others.',
  fact:'\u201cInsula\u201d is Latin for island. It sits hidden like an island inside the lateral groove, so you only see it by opening that fold.',
  view:{az:15,el:5}},
 {id:'callosum',kind:'deep',name:'Corpus Callosum',short:'Corpus callosum',color:'#f3ecd8',
  where:'Thick band of nerve fibers between the two hemispheres',
  summary:'The bridge between the left and right halves of the brain. Hundreds of millions of fibers let the two sides share information and work together.',
  funcs:['Carries messages between the hemispheres','Coordinates movements on both sides of the body','Helps combine language and spatial skills'],
  damage:'When it is cut, as in rare surgery for severe epilepsy, each half of the brain can act somewhat independently, a condition called split-brain.',
  fact:'Split-brain research by Roger Sperry and colleagues earned Sperry a share of the 1981 Nobel Prize in Physiology or Medicine.',
  view:{az:10,el:25}},
 {id:'lat_vent',kind:'deep',group:'Fluid spaces (ventricles)',name:'Lateral Ventricles',short:'Lateral ventricles',color:'#4dabf7',fluid:true,
  where:'Two C-shaped spaces, one deep inside each half of the brain',
  summary:'The largest of the brain\u2019s four connected fluid spaces. Each one curves from the front of the brain, back over the thalamus, and then down and forward into the temporal lobe. They are filled with cerebrospinal fluid, a clear, watery liquid. A thin wall called the septum pellucidum separates the two at the front, and each opens into the third ventricle through a small hole, the interventricular foramen.',
  funcs:['Hold much of the fluid inside the brain','House the choroid plexus, which makes most of the fluid','Pass the fluid on to the third ventricle through two small openings'],
  damage:'If the fluid cannot drain away, it builds up and the ventricles swell. This is called hydrocephalus. It can cause headaches, sickness and drowsiness, and in babies the head grows too fast. A thin tube called a shunt can carry the extra fluid away. The ventricles also look larger in Alzheimer\u2019s disease, because the brain tissue around them shrinks.',
  fact:'Each lateral ventricle has five parts: a front horn, a body, a wide meeting point called the atrium, a back horn, and a lower horn that curls down into the temporal lobe.',
  view:{az:35,el:22}, zoom:0.85},
 {id:'third_vent',kind:'deep',group:'Fluid spaces (ventricles)',name:'Third Ventricle',short:'Third ventricle',color:'#74c0fc',fluid:true,
  where:'A thin slit in the middle of the brain, between the two halves of the thalamus',
  summary:'A narrow, flat space on the midline. Its side walls are the thalamus and, lower down, the hypothalamus. Fluid enters it from both lateral ventricles and leaves at the back through the cerebral aqueduct. In most people a small bridge of tissue, the interthalamic adhesion, crosses it.',
  funcs:['Collects the fluid from both lateral ventricles','Passes it down into the cerebral aqueduct','Its floor and walls touch the hypothalamus, near the pituitary stalk'],
  damage:'A blockage here, for example from a small growth called a colloid cyst near its front, can suddenly stop fluid leaving the lateral ventricles and needs urgent care. Surgeons can treat some kinds of hydrocephalus by making a tiny opening in its floor, so the fluid can flow around a blockage.',
  fact:'It is only a few millimeters wide, like a slot between the two thalami, yet the fluid from both sides of the brain passes through it.',
  view:{az:5,el:12}, zoom:0.75},
 {id:'aqueduct',kind:'deep',group:'Fluid spaces (ventricles)',name:'Cerebral Aqueduct',short:'Cerebral aqueduct',color:'#3bc9db',fluid:true,
  where:'A narrow channel through the back of the midbrain',
  summary:'A thin tube about 1.5 centimeters long that carries the fluid from the third ventricle down to the fourth. It runs through the back part of the midbrain and is the narrowest part of the whole route.',
  funcs:['Connects the third and fourth ventricles','Carries all the fluid made in the upper ventricles'],
  damage:'Because it is so narrow, it is the most common place for the flow to be blocked, which causes hydrocephalus. Some babies are born with a narrowed aqueduct, and a growth pressing on the midbrain can also close it.',
  fact:'It is only about 1 to 2 millimeters wide, narrower than a drinking straw, yet roughly half a liter of fluid passes through it every day.',
  view:{az:8,el:0}, zoom:0.7},
 {id:'fourth_vent',kind:'deep',group:'Fluid spaces (ventricles)',name:'Fourth Ventricle',short:'Fourth ventricle',color:'#38d9a9',fluid:true,
  where:'A tent-shaped space between the brainstem and the cerebellum',
  summary:'Its diamond-shaped floor is the back of the pons and the upper medulla, and its pointed roof rises into the cerebellum. Three small openings, one in the middle at the bottom and one at each side, let the fluid out into the space around the brain and spinal cord. Below, it narrows into the tiny central canal of the spinal cord.',
  funcs:['Receives the fluid from the cerebral aqueduct','Lets it out through three openings into the space around the brain','Continues down as the central canal of the spinal cord'],
  damage:'If its openings are blocked, or a growth in the cerebellum presses on it, fluid builds up in all the ventricles above. Its floor lies over centers for breathing, swallowing and eye movement, so problems here can affect these too.',
  fact:'The fluid that leaves it bathes the whole brain and spinal cord. Doctors can take a small sample of it from the lower back, below the end of the spinal cord, to check for infections such as meningitis.',
  view:{az:60,el:-8}, zoom:0.75},
 {id:'choroid',kind:'deep',group:'Fluid spaces (ventricles)',name:'Choroid Plexus',short:'Choroid plexus',color:'#f06595',fluid:true,
  where:'Frilly tufts of tiny blood vessels on the walls of the ventricles',
  summary:'The fluid factory. These soft, folded tufts are packed with tiny blood vessels covered by a special layer of cells. The cells take water and salts from the blood and make clear cerebrospinal fluid, while keeping out most cells and large proteins. Tufts lie in the lateral ventricles, with a large bulge in each atrium, and in the roofs of the third and fourth ventricles.',
  funcs:['Makes most of the cerebrospinal fluid','Controls what passes from the blood into the fluid','Helps keep the fluid around the brain clean and steady'],
  damage:'Rarely, a growth here makes too much fluid. Infections can spread into the fluid through it, and bleeding from it in premature babies can lead to hydrocephalus.',
  fact:'The fluid it makes is nearly free of blood cells and has very little protein. That is why healthy cerebrospinal fluid is as clear as water.',
  view:{az:40,el:24}, zoom:0.85},
 {id:'dura',kind:'cover',group:'Coverings (meninges)',name:'Dura Mater',short:'Dura mater',color:'#b8c4d6',
  where:'Tough outer layer, just under the skull',
  summary:'The thick, tough outermost layer of the meninges. It lines the inside of the skull and folds inward to form the falx, between the hemispheres, and the tentorium, above the cerebellum. Large veins called venous sinuses run inside it. It covers the whole brain, including the cerebellum and brainstem.',
  funcs:['Protects the brain and holds it in place','Forms folds that stop the brain from shifting','Contains the venous sinuses that drain blood','Carries meningeal blood vessels and pain-sensing nerves'],
  damage:'Bleeding between the dura and the skull (an epidural hematoma) or beneath it (a subdural hematoma) can press on the brain and is an emergency.',
  badge:'Outermost layer. Turn off Meninges to tap brain parts underneath.',
  fact:'Dura mater is Latin for \u201ctough mother.\u201d The brain tissue itself has no pain sensors, but the dura does, which is why it matters in headaches.',
  view:{az:30,el:35}},
 {id:'arachnoid',kind:'cover',group:'Coverings (meninges)',name:'Arachnoid Mater',short:'Arachnoid mater',color:'#e8eef6',
  where:'Thin, web-like middle layer',
  summary:'A delicate middle layer that bridges over the brain\u2019s grooves. Beneath it is the subarachnoid space, filled with cerebrospinal fluid and crossed by fine, web-like strands. The brain\u2019s large blood vessels run in this space.',
  funcs:['Holds the cerebrospinal fluid that cushions the brain','Lets fluid drain back into the blood through small tufts','Carries the brain\u2019s main arteries in the space beneath it'],
  damage:'Bleeding beneath it, a subarachnoid hemorrhage, often from a burst aneurysm, causes a sudden, severe headache and needs emergency care. Infection of the meninges is called meningitis.',
  badge:'Middle layer. The dura above it fades so you can see it.',
  fact:'Arachnoid comes from the Greek word for spider, because its strands look like a spider\u2019s web.',
  view:{az:15,el:20}},
 {id:'pia',kind:'cover',group:'Coverings (meninges)',name:'Pia Mater',short:'Pia mater',color:'#f4a6ad',
  where:'Delicate inner layer, stuck to the brain\u2019s surface',
  summary:'The thinnest, innermost layer. It clings to the brain, following every fold and groove, and carries tiny blood vessels into the brain tissue.',
  funcs:['Covers every fold of the brain and spinal cord','Guides small blood vessels into the brain','Helps separate brain tissue from the surrounding fluid'],
  damage:'It is usually affected together with the arachnoid, for example in meningitis, an infection that causes fever, severe headache and a stiff neck.',
  badge:'Innermost layer. The layers above it fade so you can see it.',
  fact:'Pia mater means \u201ctender mother\u201d in Latin, a contrast to the tough dura mater above it.',
  view:{az:-40,el:15}},
 {id:'carotid',kind:'vessel',name:'Internal Carotid Arteries',short:'Carotid arteries',color:'#e63946',
  where:'Two large arteries rising through the neck, one on each side, entering the skull at the base of the brain',
  badge:'Arteries, shown in red, carry oxygen-rich blood from the heart.',
  summary:'The main supply line for the front and middle of the brain. Each one carries oxygen-rich blood up from the heart and feeds the anterior and middle cerebral arteries.',
  funcs:['Carry oxygen-rich blood from the heart to the brain','Supply the eyes through a small branch','Feed the anterior and middle cerebral arteries'],
  damage:'Narrowing from fatty plaque can lead to a stroke. A sudden blockage may cause one-sided weakness, trouble speaking, or loss of vision in one eye.',
  fact:'You can feel your pulse in the common carotid artery, which feeds this one, at the side of your neck just below the jaw.',
  view:{az:40,el:-15}},
 {id:'vertebral',kind:'vessel',name:'Vertebral and Basilar Arteries',short:'Vertebral and basilar',color:'#c1121f',
  where:'Two arteries climbing through the neck bones that join into one basilar artery on the front of the brainstem',
  badge:'Arteries, shown in red, carry oxygen-rich blood from the heart.',
  summary:'The supply line for the back of the brain. They feed the brainstem, the cerebellum and, through the posterior cerebral arteries, the occipital lobes.',
  funcs:['Supply the brainstem, which controls breathing and heartbeat','Supply the cerebellum','Feed the posterior cerebral arteries'],
  damage:'A stroke here can cause dizziness, double vision, trouble swallowing and poor balance. A blocked basilar artery can be life-threatening.',
  fact:'The basilar artery is one of the few places in the body where two arteries join to form one.',
  view:{az:55,el:-20}, zoom:0.85},
 {id:'willis',kind:'vessel',name:'Circle of Willis',short:'Circle of Willis',color:'#ff6b6b',
  where:'Ring of connected arteries under the brain, around the pituitary stalk',
  badge:'Best seen from below. The view turns to show it.',
  summary:'A ring that links the front blood supply (carotids) with the back supply (vertebral and basilar). If one route narrows, blood can often reroute through the ring.',
  funcs:['Connects the front and back blood supplies','Provides backup routes for blood flow','Gives rise to the anterior, middle and posterior cerebral arteries'],
  damage:'It is a common site for aneurysms, weak bulging spots in an artery wall. A burst aneurysm causes bleeding around the brain and a sudden, severe headache.',
  fact:'It is named after English physician Thomas Willis, who described it in 1664. Many people have a slightly incomplete circle.',
  view:{az:60,el:-62}, zoom:0.75},
 {id:'aca',kind:'vessel',name:'Anterior Cerebral Arteries',short:'Anterior cerebral',color:'#ff8fa3',
  where:'Run forward from the circle of Willis, then arch back along the inner surface between the hemispheres',
  badge:'Mostly inside the groove between the hemispheres. X-ray shows the full path.',
  summary:'Supply the inner surfaces of the frontal and parietal lobes, including the leg area of the motor and sensory cortex, and much of the corpus callosum.',
  funcs:['Supply the inner frontal and parietal lobes','Feed the leg area of the movement and touch maps','Supply most of the corpus callosum'],
  damage:'Can cause weakness or numbness in the opposite leg more than the arm, along with changes in motivation and behavior.',
  fact:'The leg part of the body map lies on the inner surface of the brain, which is why a stroke in this artery affects the leg more than the face or arm.',
  view:{az:35,el:50}},
 {id:'mca',kind:'vessel',name:'Middle Cerebral Arteries',short:'Middle cerebral',color:'#ef233c',
  where:'The largest branches, running out through the lateral groove and spreading over the outer surface',
  summary:'Supply most of the outer surface of the frontal, parietal and temporal lobes, including the face and arm areas and, on the left, the language areas.',
  funcs:['Supply the outer surface of the brain','Feed the face and arm areas of the movement and touch maps','Supply the language areas on the left side','Send small branches to the basal ganglia'],
  damage:'This is the most common site of stroke. It often causes face and arm weakness on the opposite side, and speech problems if the left side is affected.',
  fact:'The F.A.S.T. stroke signs (face drooping, arm weakness, speech difficulty, time to call emergency services) match what these strokes usually cause.',
  view:{az:5,el:8}},
 {id:'pca',kind:'vessel',name:'Posterior Cerebral Arteries',short:'Posterior cerebral',color:'#f25c54',
  where:'Branch from the top of the basilar artery and curve back around the midbrain to the back of the brain',
  summary:'Supply the occipital lobes, which handle vision, along with the lower temporal lobes, parts of the hippocampus and the thalamus.',
  funcs:['Supply the visual cortex','Supply the lower temporal lobe and parts of the hippocampus','Supply the thalamus'],
  damage:'Can cause loss of the same half of vision in both eyes, and sometimes memory problems.',
  fact:'A stroke here can take away half of what a person sees while their eyes stay completely healthy.',
  view:{az:-60,el:-5}},
 {id:'veins',kind:'vessel',name:'Veins and Venous Sinuses',short:'Veins and sinuses',color:'#4361ee',
  where:'Surface veins and large channels along the top midline and around the back, draining into the jugular veins',
  badge:'Veins, shown in blue, carry used blood back to the heart.',
  summary:'After the brain uses the oxygen, blood flows through surface veins into wide channels called sinuses, then out through the jugular veins in the neck back to the heart.',
  funcs:['Drain used blood from the brain','Return the fluid that cushions the brain to the bloodstream','Help keep pressure inside the skull balanced'],
  damage:'A clot in a sinus can cause severe headaches, raised pressure inside the skull and seizures.',
  fact:'Unlike most veins in the body, the brain\u2019s venous sinuses have no valves.',
  view:{az:-40,el:35}},
 {id:'bp_motor',kind:'bpath',group:'Pathways',name:'Voluntary Movement Pathway',short:'Movement pathway',color:'#ffd166',
  where:'Motor cortex to the spinal cord (the corticospinal tract)',hFuncs:'Step by step',
  summary:'When you decide to move, nerve cells in the motor cortex send signals down long axons through the brainstem to the spinal cord. Most of these fibers cross to the other side in the medulla, so each side of the brain controls the muscles on the opposite side of the body.',
  funcs:['Motor cortex: large pyramidal neurons fire to start the movement','Internal capsule: the fibers squeeze through a narrow band of white matter between the thalamus and the lentiform nucleus of the basal ganglia','Midbrain and pons: they run down the front of the brainstem','Medulla: most fibers cross to the other side at the pyramids','Spinal cord: they reach motor neurons that carry the command out to the muscles'],
  damage:'A small stroke in the internal capsule, where these fibers are packed tightly together, can weaken the whole opposite side of the body.',
  fact:'The axons that move your legs run from the top of the brain to the lower spinal cord, so a single nerve cell can be around half a meter long.',
  rel:['motor','midbrain','pons','medulla'], view:{az:35,el:6}, zoom:0.95},
 {id:'bp_touch',kind:'bpath',group:'Pathways',name:'Touch and Body Position Pathway',short:'Touch pathway',color:'#4dabf7',
  where:'Spinal cord to the sensory cortex (the dorsal column pathway)',hFuncs:'Step by step',
  summary:'Fine touch, vibration and the sense of where your limbs are travel up the back of the spinal cord to the medulla. There the signal is passed to a new nerve cell and crosses to the other side, then rises through the brainstem to the thalamus, which sends it on to the sensory cortex.',
  funcs:['Spinal cord: the signal rises on the same side it entered, in the back columns','Medulla: it is passed to a second nerve cell, which crosses to the other side','Pons and midbrain: it climbs in a ribbon of fibers called the medial lemniscus','Thalamus: a third nerve cell relays it','Sensory cortex: you feel the touch, mapped to the right part of the body'],
  damage:'Damage along this route can make it hard to tell where a limb is with your eyes closed, or to recognize an object by touch alone.',
  fact:'Because the route crosses over, a touch on your right hand is felt first by the left side of your brain.',
  rel:['medulla','pons','midbrain','thalamus','sensory'], view:{az:30,el:6}, zoom:0.95},
 {id:'bp_pain',kind:'bpath',group:'Pathways',name:'Pain and Temperature Pathway',short:'Pain pathway',color:'#ff6b6b',
  where:'Spinal cord to the thalamus and cortex (the spinothalamic tract)',hFuncs:'Step by step',
  summary:'Pain and temperature signals cross to the other side in the spinal cord soon after they enter, then rise straight to the thalamus. From there the signal splits: the sensory cortex works out where it hurts and how much, while the insula and the cingulate cortex make it feel unpleasant and urge you to act.',
  funcs:['Spinal cord: the signal crosses over almost as soon as it enters','Brainstem: it rises along the side of the medulla, pons and midbrain','Thalamus: a relay sends it on to several areas at once','Sensory cortex: where it hurts and how strongly','Insula and cingulate cortex: how unpleasant it feels, and the drive to do something about it'],
  damage:'Damage to one side of this pathway in the spinal cord can leave a person unable to feel pain or temperature on the opposite side of the body below that level.',
  fact:'The brain can turn pain down. Pathways running back down from the brainstem can block pain signals in the spinal cord, which is one reason an injury may not hurt at first in an emergency.',
  rel:['medulla','pons','midbrain','thalamus','sensory','insula','cingulate'], view:{az:30,el:8}, zoom:0.95},
 {id:'bp_memory',kind:'bpath',group:'Pathways',name:'Memory Circuit (Papez Circuit)',short:'Memory circuit',color:'#38d9a9',
  where:'Hippocampus, mammillary bodies, thalamus and cingulate cortex',hFuncs:'Step by step',
  summary:'This loop links the hippocampus with the rest of the brain. Signals leave the hippocampus through an arching bundle called the fornix, reach the mammillary bodies at the base of the brain, pass to the front of the thalamus, then to the cingulate cortex, and return to the hippocampus. It helps hold a new experience together long enough for it to become a lasting memory.',
  funcs:['Hippocampus: ties what, where and when together into a new memory','Fornix: an arching bundle carries the signal over the thalamus','Mammillary bodies: two small bumps at the base of the brain relay it','Front of the thalamus: passes it up to the cortex','Cingulate cortex: links the memory with emotion and attention, then sends it back through the cingulum bundle and the entorhinal cortex to the hippocampus'],
  damage:'Damage to parts of this loop can make it very hard to form new memories. In Korsakoff syndrome, a severe lack of vitamin B1 (thiamine) damages the mammillary bodies and the thalamus.',
  fact:'The loop is named after the American scientist James Papez, who described it in 1937. He thought it was mainly for emotion; today it is known to matter most for memory.',
  rel:['hippocampus','hypothalamus','thalamus','cingulate'], view:{az:12,el:12}, zoom:0.85},
 {id:'bp_reward',kind:'bpath',group:'Pathways',name:'Reward Pathway (Dopamine)',short:'Reward pathway',color:'#c77dff',
  where:'Midbrain to the nucleus accumbens and the prefrontal cortex',hFuncs:'Step by step',
  summary:'Dopamine nerve cells in a small area of the midbrain, the ventral tegmental area, send signals forward to the nucleus accumbens, deep in the brain, and to the prefrontal cortex. These signals help you learn which actions lead to good things and motivate you to seek them again.',
  funcs:['Ventral tegmental area (midbrain): dopamine cells fire when something turns out better than expected','Nucleus accumbens: dopamine here drives wanting and motivation','Prefrontal cortex: dopamine here helps with planning, focus and decisions','Learning: next time, the signs that came before the reward release dopamine by themselves'],
  damage:'Addictive drugs push dopamine in this pathway far above normal, which can teach the brain to crave them. Too little activity here is linked to low motivation.',
  fact:'Dopamine is less about pleasure itself and more about wanting and learning. Dopamine cells fire most when a reward is better than expected, and go quiet when it is worse.',
  rel:['midbrain','basal','prefrontal'], view:{az:12,el:10}, zoom:0.85},
 {id:'bp_bg',kind:'bpath',group:'Pathways',name:'Movement Selection Loop (Basal Ganglia)',short:'Movement loop',color:'#ff922b',
  where:'Cortex, basal ganglia, substantia nigra and thalamus',hFuncs:'Step by step',
  summary:'Before you move, a loop through the basal ganglia helps choose which movement to make and holds back the others. The cortex sends plans to the striatum, dopamine from the substantia nigra tunes the loop, and the result passes through the thalamus and back to the motor cortex.',
  funcs:['Cortex: sends possible movement plans to the striatum','Substantia nigra: dopamine sets how easily movements get started','Striatum and globus pallidus: release the chosen movement and hold back the others','Thalamus: passes the go-ahead back up to the cortex','Motor and premotor cortex: start the chosen movement'],
  damage:'In Parkinson’s disease the dopamine cells of the substantia nigra slowly die. Movements become slow and hard to start, and a tremor at rest is common.',
  fact:'By the time Parkinson’s symptoms appear, the striatum has usually lost well over half of its dopamine, because the rest of the loop can make up for the loss for years.',
  rel:['snigra','basal','thalamus','premotor','motor'], view:{az:35,el:12}, zoom:0.85},
 {id:'bp_language',kind:'bpath',group:'Pathways',name:'Language Pathway',short:'Language pathway',color:'#f783ac',
  where:'Left hemisphere: auditory cortex, Wernicke’s area and Broca’s area',hFuncs:'Step by step',
  summary:'To repeat a word you hear, the signal goes from the auditory cortex to Wernicke’s area, which recognizes the word, then along a curved bundle called the arcuate fasciculus to Broca’s area, which plans the speech, and on to the motor cortex, which moves the lips, tongue and voice box. In most people this network is in the left hemisphere.',
  funcs:['Auditory cortex: hears the sounds of the word','Wernicke’s area: recognizes the word and its meaning','Arcuate fasciculus: a curved bundle of fibers carries it forward','Broca’s area: plans the sounds and grammar of the reply','Motor cortex: moves the lips, tongue and voice box'],
  damage:'Damage to the arcuate fasciculus can cause conduction aphasia: the person understands and can speak, but has great trouble repeating what they hear.',
  fact:'In roughly 9 out of 10 right-handed people, language is handled mainly by the left hemisphere. Left-handed people are more likely to share it between both sides.',
  rel:['auditory','wernicke','broca','motor'], view:{az:4,el:8}, zoom:0.9},
 {id:'bp_fear',kind:'bpath',group:'Pathways',name:'Fear Pathway',short:'Fear pathway',color:'#fa5252',
  where:'Thalamus, amygdala, hypothalamus and brainstem',hFuncs:'Step by step',
  summary:'When something might be dangerous, the thalamus sends a quick, rough signal straight to the amygdala and a slower, detailed one through the cortex. The amygdala then sets off the hypothalamus and the brainstem, which speed up the heart, release stress hormones and get the body ready to act.',
  funcs:['Thalamus: sends a fast, rough copy of what you sensed straight to the amygdala','Sensory cortex: a slower route works out exactly what it is','Amygdala: judges whether it is a threat','Hypothalamus and pituitary: release stress hormones','Brainstem: the midbrain’s periaqueductal grey can make you freeze, and the medulla speeds up the heart and breathing'],
  damage:'People with damage to both amygdalae may not feel fear in the usual way and can miss real danger. An overactive fear pathway is linked to anxiety.',
  fact:'The fast route is why you can jump back from a stick that looks like a snake before you know what it is. A moment later the slow route tells you it is only a stick.',
  rel:['thalamus','auditory','amygdala','hypothalamus','pituitary','midbrain','medulla'], view:{az:30,el:6}, zoom:0.9},
 {id:'cn_all',kind:'cnerve',group:'Cranial nerves',name:'The Twelve Cranial Nerves',short:'All cranial nerves',color:'#e8d48b',
  where:'Twelve pairs leaving the underside of the brain and the brainstem',
  summary:'Most nerves connect to the spinal cord, but twelve pairs leave the brain directly. They are numbered I to XII from front to back, in the order they leave the brain. Some carry only sensations (such as smell, sight and hearing), some only movement (such as the eye muscles and the tongue), and some carry both.',
  funcs:['I to II leave the front of the brain: smell and sight','III to XII leave the brainstem','Five control the eyes, face, jaw and tongue','The vagus nerve reaches down to the heart, lungs and gut'],
  damage:'Doctors test the cranial nerves one by one in a quick bedside exam. Because each nerve leaves at a known place, a problem with one or two of them helps show exactly where in the brain or skull the trouble is.',
  fact:'Only two cranial nerves, the olfactory and the optic, leave the brain above the brainstem. The other ten come from the midbrain, pons and medulla.',
  test:'A cranial nerve exam takes only a few minutes: smell, vision and pupils, eye movements, feeling and movement of the face, hearing and balance, swallowing and voice, shoulder shrug, and sticking out the tongue.',
  num:'I–XII', view:{az:90,el:-62}, zoom:1.25, at:[0,-0.5,0.3]},
 {id:'cn_olf',kind:'cnerve',group:'Cranial nerves',name:'Olfactory Nerve (I)',short:'I Olfactory',color:'#9be15d',num:'I',type:'Sensory',
  where:'From the nose up into the olfactory bulb, under the frontal lobe',
  summary:'Smell receptor cells in the roof of the nose send tiny nerve fibers up through small holes in the skull, the cribriform plate, into the olfactory bulb. From there the olfactory tract carries smell straight into the brain.',
  funcs:['Smelling odors','Much of the flavor of food','Warning smells such as smoke or spoiled food'],
  damage:'Losing the sense of smell is called anosmia. A blow to the head can tear the fine fibers where they pass through the skull. Without smell, food also tastes flat.',
  fact:'Smell is the only sense that reaches the cortex without passing through the thalamus first.',
  test:'With the eyes closed and one nostril blocked, the person names a familiar smell such as coffee or peppermint. Then the other side is tested.',
  view:{az:70,el:-45}, zoom:0.7, at:[0,-0.15,0.6]},
 {id:'cn_opt',kind:'cnerve',group:'Cranial nerves',name:'Optic Nerve (II)',short:'II Optic',color:'#5ec8ff',num:'II',type:'Sensory',
  where:'From the back of each eye to the optic chiasm, then the optic tracts',
  summary:'Each optic nerve leaves the back of the eye and meets its partner at the optic chiasm, just above the pituitary gland. There the fibers from the inner half of each eye cross, so each side of the brain receives the opposite half of what you see. The optic tracts then carry the signals back to the thalamus.',
  funcs:['Sight','Carrying the light signal for the pupil reflex','Sending the right and left halves of what you see to opposite sides of the brain'],
  damage:'Damage to one optic nerve blurs or darkens vision in that eye. A pituitary tumor pressing on the chiasm from below takes away the outer side vision of both eyes.',
  fact:'The optic nerve is really part of the brain itself: it is wrapped in the same three meninges and made of the same kind of tissue.',
  test:'Reading an eye chart, checking side vision by bringing a finger in from the side, and looking at the back of the eye with a light called an ophthalmoscope.',
  view:{az:70,el:-50}, zoom:0.8, at:[0,-0.2,0.55]},
 {id:'cn_ocul',kind:'cnerve',group:'Cranial nerves',name:'Oculomotor Nerve (III)',short:'III Oculomotor',color:'#ffb347',num:'III',type:'Motor',
  where:'Front of the midbrain, between the cerebral peduncles',
  summary:'The oculomotor nerve moves the eye up, down and in, using four of the six eye muscles. It also lifts the upper eyelid, makes the pupil smaller in bright light, and helps the lens focus up close.',
  funcs:['Moving the eye up, down and toward the nose','Lifting the upper eyelid','Making the pupil smaller in bright light','Focusing on near objects'],
  damage:'The eye turns down and out, the eyelid droops, and the pupil may be wide. Because a swelling brain can press on this nerve, a suddenly wide pupil can be an emergency sign.',
  fact:'This one nerve controls four of the six muscles that move each eye, plus the eyelid and the pupil.',
  test:'The person follows a finger in an H shape with their eyes, and the doctor shines a light into each eye to watch the pupils get smaller.',
  view:{az:60,el:-40}, zoom:0.8, at:[0.15,-0.25,0.5]},
 {id:'cn_troch',kind:'cnerve',group:'Cranial nerves',name:'Trochlear Nerve (IV)',short:'IV Trochlear',color:'#ffd166',num:'IV',type:'Motor',
  where:'Back of the midbrain (the only cranial nerve that leaves from the back)',
  summary:'The trochlear nerve moves one eye muscle, the superior oblique. Its tendon runs through a little pulley near the nose, so the muscle turns the eye down and toward the nose, as when you look down to read or walk down stairs.',
  funcs:['Turning the eye down and toward the nose','Helping keep the eye level when the head tilts'],
  damage:'Double vision when looking down, such as reading or going downstairs. People often tilt their head to the opposite side to keep the image single.',
  fact:'It is the thinnest cranial nerve but has the longest path inside the skull, and it is the only one that crosses to the other side before leaving the brainstem.',
  test:'The person looks down and toward the nose, and the doctor checks for double vision.',
  view:{az:35,el:-30}, zoom:0.85, at:[0.15,-0.25,0.35]},
 {id:'cn_trig',kind:'cnerve',group:'Cranial nerves',name:'Trigeminal Nerve (V)',short:'V Trigeminal',color:'#ff6b9d',num:'V',type:'Sensory and motor',
  where:'Side of the pons',
  summary:'The trigeminal nerve is the main nerve of feeling for the face. After a large ganglion it splits into three branches: the ophthalmic branch for the forehead and eye, the maxillary branch for the cheek and upper teeth, and the mandibular branch for the lower jaw and teeth, which also moves the chewing muscles.',
  funcs:['Feeling touch, pain and temperature on the face','Feeling in the eye, nose, mouth and teeth','Moving the chewing muscles','The blink reflex when the eye is touched'],
  damage:'Numbness in part of the face. In trigeminal neuralgia, brief attacks of severe, electric-shock-like pain shoot across one side of the face.',
  fact:'It is the largest cranial nerve, and its name means "three twins" for its three branches.',
  test:'Light touch on the forehead, cheek and jaw on both sides, feeling the jaw muscles while the person clenches their teeth, and a gentle touch to the eye to check the blink.',
  view:{az:30,el:-25}, zoom:1.0, at:[0.25,-0.4,0.5]},
 {id:'cn_abd',kind:'cnerve',group:'Cranial nerves',name:'Abducens Nerve (VI)',short:'VI Abducens',color:'#f4a261',num:'VI',type:'Motor',
  where:'Front of the brainstem, where the pons meets the medulla',
  summary:'The abducens nerve moves one eye muscle, the lateral rectus, which turns the eye outward, away from the nose. It climbs a long way up the base of the skull before reaching the eye.',
  funcs:['Turning the eye outward','Working with the other eye nerves so both eyes point at the same thing'],
  damage:'The eye cannot turn outward, causing double vision when looking to that side. Because of its long path, raised pressure inside the skull can stretch this nerve first.',
  fact:'Its name means "leading away", because it turns the eye away from the nose.',
  test:'The person looks to each side without moving the head, and the doctor checks that each eye turns fully outward.',
  view:{az:50,el:-35}, zoom:0.9, at:[0.15,-0.4,0.4]},
 {id:'cn_fac',kind:'cnerve',group:'Cranial nerves',name:'Facial Nerve (VII)',short:'VII Facial',color:'#c77dff',num:'VII',type:'Sensory and motor',
  where:'Side of the brainstem, where the pons meets the medulla',
  summary:'The facial nerve moves the muscles of facial expression. It passes through the skull bone near the ear, leaves just below it, and fans out across the face in five main branches. It also carries taste from the front two-thirds of the tongue and helps make tears and saliva.',
  funcs:['Smiling, frowning, closing the eyes and raising the eyebrows','Taste on the front two-thirds of the tongue','Making tears and saliva','Softening very loud sounds in the ear'],
  damage:'In Bell’s palsy, one whole side of the face becomes weak, including the forehead, and the eye may not close. Most people recover over weeks to months.',
  fact:'Its five branches spread across the face like the fingers of a hand: temporal, zygomatic, buccal, mandibular and cervical.',
  test:'The person raises their eyebrows, shuts their eyes tight, smiles, and puffs out their cheeks, while the doctor compares the two sides.',
  view:{az:18,el:-8}, zoom:1.1, at:[0.3,-0.6,0.35]},
 {id:'cn_vest',kind:'cnerve',group:'Cranial nerves',name:'Vestibulocochlear Nerve (VIII)',short:'VIII Vestibulocochlear',color:'#4dd0e1',num:'VIII',type:'Sensory',
  where:'Side of the brainstem, next to the facial nerve',
  summary:'This nerve has two parts. The cochlear part carries hearing from the coiled cochlea, and the vestibular part carries balance from the semicircular canals and the vestibule, which sense turning and tilting of the head.',
  funcs:['Hearing','Sensing head turns and tilts','Keeping the eyes steady while the head moves'],
  damage:'Hearing loss, ringing in the ear, or dizziness and a spinning feeling (vertigo). A slow, harmless growth on this nerve, an acoustic neuroma, often first shows as hearing loss in one ear.',
  fact:'The cochlea is about the size of a pea and coils around about two and a half times.',
  test:'Whispering or rubbing fingers near each ear, a tuning fork, and watching the eyes during head movements to check balance.',
  view:{az:40,el:-12}, zoom:0.95, at:[0.25,-0.55,0.0]},
 {id:'cn_glos',kind:'cnerve',group:'Cranial nerves',name:'Glossopharyngeal Nerve (IX)',short:'IX Glossopharyngeal',color:'#a3e635',num:'IX',type:'Sensory and motor',
  where:'Side of the medulla, as a row of rootlets',
  summary:'The glossopharyngeal nerve carries taste and feeling from the back third of the tongue and the throat, and it starts the gag reflex. It also carries signals from pressure and oxygen sensors in the neck and helps one throat muscle lift during swallowing.',
  funcs:['Taste and feeling on the back third of the tongue','Feeling in the throat that starts the gag reflex','Reporting blood pressure and oxygen from sensors in the neck','Helping make saliva'],
  damage:'Loss of the gag reflex on that side and some trouble swallowing. It is rarely damaged alone, because it leaves the skull through the same opening as the vagus and accessory nerves.',
  fact:'Its name means "tongue and throat".',
  test:'Gently touching the back of the throat to check the gag reflex on each side, usually together with the vagus nerve.',
  view:{az:30,el:-8}, zoom:1.2, at:[0.15,-0.9,0.25]},
 {id:'cn_vag',kind:'cnerve',group:'Cranial nerves',name:'Vagus Nerve (X)',short:'X Vagus',color:'#ff8a65',num:'X',type:'Sensory and motor',
  where:'Side of the medulla, as a row of rootlets just below the glossopharyngeal nerve',
  summary:'The vagus nerve leaves the skull and travels down the neck beside the carotid artery into the chest and abdomen. It moves the muscles of the throat and voice box, slows the heart, and helps control breathing and digestion. It also carries a great deal of information from the organs back to the brain.',
  funcs:['Swallowing and speaking (throat and voice box muscles)','Slowing the heart','Helping control breathing and digestion','Carrying signals from the organs back to the brain'],
  damage:'A hoarse voice, trouble swallowing, and the soft palate lifting unevenly. Damage to its branch to the voice box can leave a weak, breathy voice.',
  fact:'Vagus means "wandering" in Latin, and about four out of five of its fibers carry information from the body to the brain.',
  test:'The person says "ah" while the doctor checks that the uvula rises straight up in the middle. The doctor also listens to the voice and checks swallowing.',
  view:{az:30,el:-5}, zoom:1.6, at:[0.15,-1.3,0.15]},
 {id:'cn_acc',kind:'cnerve',group:'Cranial nerves',name:'Accessory Nerve (XI)',short:'XI Accessory',color:'#90caf9',num:'XI',type:'Motor',
  where:'From the upper spinal cord, up into the skull and out beside the vagus nerve',
  summary:'The accessory nerve moves two large muscles: the sternocleidomastoid, which turns and bends the head, and the trapezius, which shrugs the shoulders. Its roots rise from the upper spinal cord into the skull and then leave through the same opening as the vagus nerve.',
  funcs:['Turning the head','Shrugging the shoulders','Helping lift the arm above the head'],
  damage:'A weak shrug and a drooping shoulder on that side. It can be injured during surgery in the side of the neck.',
  fact:'Most of its fibers start in the spinal cord, not the brain, yet it is still counted as a cranial nerve because it passes through the skull.',
  test:'The person shrugs their shoulders and turns their head against the doctor’s hand.',
  view:{az:55,el:-2}, zoom:1.25, at:[0.3,-1.2,-0.25]},
 {id:'cn_hypo',kind:'cnerve',group:'Cranial nerves',name:'Hypoglossal Nerve (XII)',short:'XII Hypoglossal',color:'#e57373',num:'XII',type:'Motor',
  where:'Front of the medulla, as rootlets between the pyramid and the olive',
  summary:'The hypoglossal nerve moves the muscles of the tongue. It leaves the skull through its own small canal and curves forward under the jaw into the tongue.',
  funcs:['Moving the tongue','Shaping sounds when speaking','Moving food while chewing and swallowing'],
  damage:'The tongue points toward the weak side when stuck out, and over time that side may shrink. Speech and swallowing can be affected.',
  fact:'Its name means "under the tongue".',
  test:'The person sticks out their tongue to check that it comes out straight, then pushes it into each cheek against the doctor’s finger.',
  view:{az:35,el:-15}, zoom:1.1, at:[0.1,-0.9,0.35]},
 {id:'n_brain',kind:'nerve',mode:'nerves',group:'Central nervous system',name:'Brain',short:'Brain',color:'#f4a7b9',
  where:'Inside the skull',
  summary:'The control center of the nervous system. Together with the spinal cord it forms the central nervous system, which takes in information, makes sense of it and sends out commands.',
  funcs:['Thinking, memory and emotion','Making sense of everything you see, hear and feel','Planning and controlling movement','Running breathing, heartbeat and sleep'],
  damage:'Effects depend on which part is hurt. Switch to Brain mode to explore each region.',
  fact:'The brain is only about 2% of your body weight, yet it uses around 20% of your energy.',
  view:{az:60,el:10}, at:[0,1.78,0], zoom:0.22, jump:true},
 {id:'n_cord',kind:'nerve',mode:'nerves',group:'Central nervous system',name:'Spinal Cord',short:'Spinal cord',color:'#ffcf56',
  where:'Inside the spine, from the base of the brain to about the first or second lumbar vertebra (L1\u2013L2)',
  summary:'The main highway between the brain and the body. It carries messages up and down and can also handle simple reflexes on its own, without waiting for the brain.',
  funcs:['Carries touch, pain and position signals up to the brain','Carries movement commands down to the muscles','Runs fast reflexes, like pulling your hand from a hot stove','Gives rise to 31 pairs of spinal nerves'],
  damage:'An injury can cause loss of feeling and movement below the injured level. The higher the injury, the more of the body is affected.',
  fact:'In adults it is about as thick as a finger and roughly 45 cm (18 inches) long.',
  view:{az:-120,el:10}, at:[0,1.0,-0.1], zoom:0.55},
 {id:'n_cauda',kind:'nerve',mode:'nerves',group:'Central nervous system',name:'Cauda Equina',short:'Cauda equina',color:'#ffa94d',
  where:'Bundle of nerve roots at the bottom of the spinal canal',
  summary:'The spinal cord ends in the upper part of the lower back, so the nerve roots for the legs, bladder and bowel travel the rest of the way down as a loose bundle.',
  funcs:['Supplies movement and feeling to the legs','Bladder and bowel control','Feeling in the seat area'],
  damage:'Cauda equina syndrome is an emergency: back pain with numbness in the seat area, leg weakness and bladder or bowel trouble.',
  fact:'The name is Latin for \u201chorse\u2019s tail,\u201d because the bundle of roots looks like one.',
  view:{az:-120,el:0}, at:[0,0.25,-0.1], zoom:0.35},
 {id:'n_dura',kind:'nerve',mode:'nerves',group:'Coverings (meninges)',name:'Dura Mater',short:'Dura mater',color:'#c3cfe0',
  where:'Tough outer layer around the brain and spinal cord',
  summary:'The thick outer layer. In the spine it forms a tube called the dural sac, which extends below the end of the spinal cord and holds the cauda equina in fluid.',
  funcs:['Protects the brain and spinal cord','Anchors and holds them in place','Carries pain-sensing nerves and blood vessels'],
  damage:'Bleeding under the dura (a subdural hematoma) can press on the brain. A tear can leak spinal fluid and cause headaches when standing.',
  fact:'Because the dural sac extends below the cord, doctors can take fluid samples there in a lumbar puncture without touching the cord.',
  view:{az:-120,el:5}, at:[0,0.4,-0.1], zoom:0.5, jump:true},
 {id:'n_arachnoid',kind:'nerve',mode:'nerves',group:'Coverings (meninges)',name:'Arachnoid Mater',short:'Arachnoid mater',color:'#eef3fa',
  where:'Thin middle layer, just inside the dura',
  summary:'A thin, web-like layer. Beneath it, the subarachnoid space is filled with cerebrospinal fluid that cushions the brain and spinal cord.',
  funcs:['Holds the cerebrospinal fluid','Cushions the brain and cord against bumps','Carries the main blood vessels in the space beneath it'],
  damage:'Infection here and in the pia is meningitis, which causes fever, severe headache and a stiff neck and needs urgent treatment.',
  fact:'You make about half a liter of cerebrospinal fluid every day, and it is renewed several times daily.',
  view:{az:-120,el:5}, at:[0,0.8,-0.1], zoom:0.55, jump:true},
 {id:'n_pia',kind:'nerve',mode:'nerves',group:'Coverings (meninges)',name:'Pia Mater',short:'Pia mater',color:'#f4a6ad',
  where:'Delicate inner layer stuck to the brain and spinal cord',
  summary:'The thinnest layer, clinging to the surface of the brain and spinal cord. Below the end of the cord it continues as a thin thread, the filum terminale, that anchors the cord.',
  funcs:['Covers every fold of the brain and cord','Carries tiny blood vessels into nerve tissue','Anchors the spinal cord at its lower end'],
  damage:'It is usually affected together with the arachnoid, as in meningitis.',
  fact:'The filum terminale is a thin strand of pia that runs from the end of the spinal cord down to the tailbone.',
  view:{az:-120,el:5}, at:[0,0.8,-0.1], zoom:0.45, jump:true},
 {id:'n_cranial',kind:'nerve',mode:'nerves',group:'Head and trunk',name:'Cranial Nerves',short:'Cranial nerves',color:'#b388ff',
  where:'Twelve pairs that leave the brain directly, most from the brainstem',
  summary:'They connect the brain to the head and neck for sight, smell, hearing, taste, facial movement and feeling, eye movement and swallowing. The model shows the main paths for smell, vision, eye movement, the face, hearing, the throat, the tongue and the neck.',
  funcs:['Olfactory nerve: smell','Optic nerve: vision','Oculomotor, trochlear and abducens nerves: eye movements','Trigeminal nerve: feeling in the face and chewing','Facial nerve: expressions and some taste','Vestibulocochlear nerve: hearing and balance','Glossopharyngeal nerve: swallowing and taste','Hypoglossal nerve: moving the tongue','Accessory nerve: neck and shoulder muscles'],
  damage:'Bell\u2019s palsy affects the facial nerve and makes one side of the face droop. Trigeminal neuralgia causes sudden, sharp face pain.',
  fact:'One cranial nerve, the vagus, travels far down into the chest and abdomen. It has its own entry here.',
  view:{az:50,el:5}, at:[0,1.75,0.08], zoom:0.22},
 {id:'n_vagus',kind:'nerve',mode:'nerves',group:'Head and trunk',name:'Vagus Nerve',short:'Vagus nerve',color:'#4dd0e1',
  where:'From the brainstem down the neck to the heart, lungs and digestive organs',
  summary:'The main nerve of the rest-and-digest system. It slows the heart, helps digestion and carries messages from the organs back to the brain.',
  funcs:['Slows the heart rate','Controls the voice box and swallowing','Keeps digestion moving','Reports how the organs are doing to the brain'],
  damage:'Can cause a hoarse voice, trouble swallowing, slow digestion and changes in heart rate.',
  fact:'\u201cVagus\u201d means wandering in Latin, a fitting name for the longest cranial nerve. Most of its fibers carry messages from the organs up to the brain.',
  view:{az:60,el:5}, at:[0,1.1,0], zoom:0.6},
 {id:'n_phrenic',kind:'nerve',mode:'nerves',group:'Head and trunk',name:'Phrenic Nerve',short:'Phrenic nerve',color:'#81c784',
  where:'From the neck down through the chest to the diaphragm',
  summary:'Controls the diaphragm, the dome-shaped muscle under the lungs that does most of the work of breathing.',
  funcs:['Tightens the diaphragm with every breath','Carries feeling from parts of the diaphragm'],
  damage:'Damage on one side can weaken half of the diaphragm and cause shortness of breath.',
  fact:'Medical students learn \u201cC3, 4, 5 keeps the diaphragm alive,\u201d because the nerve comes from those three neck levels.',
  view:{az:70,el:5}, at:[0,1.15,0], zoom:0.5},
 {id:'n_sympathetic',kind:'nerve',mode:'nerves',group:'Head and trunk',name:'Sympathetic Chain',short:'Sympathetic chain',color:'#ff8a65',
  where:'Two beaded strands running alongside the spine',
  summary:'Part of the automatic nervous system that drives fight or flight. The beads are relay stations called ganglia that send signals out to the organs.',
  funcs:['Raises heart rate and blood pressure','Widens the pupils and airways','Releases stored energy','Triggers sweating','Slows digestion during stress'],
  damage:'Disruption of the neck section can cause Horner\u2019s syndrome: a drooping eyelid, a small pupil and less sweating on one side of the face.',
  fact:'Its partner, the rest-and-digest system, works largely through the vagus nerve to calm the body back down.',
  view:{az:20,el:5}, at:[0,0.85,-0.08], zoom:0.6},
 {id:'n_intercostal',kind:'nerve',mode:'nerves',group:'Head and trunk',name:'Intercostal Nerves',short:'Intercostal nerves',color:'#ffe082',
  where:'Run between the ribs around the chest',
  summary:'Spinal nerves from the chest section of the cord. They move the muscles between the ribs and carry feeling from the skin of the chest and belly.',
  funcs:['Move the rib muscles that help you breathe','Feeling in the chest and belly skin','Supply some belly muscles'],
  damage:'Shingles often follows one of these nerves, causing a painful band-shaped rash.',
  fact:'Shingles shows up as a stripe on one side of the body because the virus wakes up inside a single nerve.',
  view:{az:40,el:10}, at:[0,1.0,0], zoom:0.45},
 {id:'n_spinal',kind:'nerve',mode:'nerves',group:'Head and trunk',name:'Spinal Nerves',short:'Spinal nerves',color:'#ffe9a8',
  where:'Thirty-one pairs leaving the spinal cord between the vertebrae',
  summary:'Each spinal nerve forms from two roots: a back (dorsal) root that brings sensations in, with a small swelling called the dorsal root ganglion, and a front (ventral) root that carries commands out. The model shows all 31 pairs: 8 cervical, 12 thoracic, 5 lumbar, 5 sacral and 1 coccygeal. The faint column behind them is the spine.',
  funcs:['Carry sensations from the body into the spinal cord','Carry movement commands out to the muscles','Join into plexuses that form the nerves of the arms and legs','Each supplies its own strip of skin, called a dermatome'],
  damage:'A herniated disc can pinch a spinal nerve root, causing pain, numbness or weakness along that nerve\u2019s path, as in sciatica.',
  fact:'There are 8 cervical nerves but only 7 neck vertebrae, because the first pair leaves above the first vertebra.',
  view:{az:-120,el:5}, at:[0,0.8,-0.1], zoom:0.7},
 {id:'n_enteric',kind:'nerve',mode:'nerves',group:'Head and trunk',name:'Enteric Nervous System',short:'Enteric (gut) nerves',color:'#9be7a5',
  where:'A mesh of nerves in the walls of the digestive tract',
  summary:'A network in the walls of the stomach and intestines that can run digestion largely on its own, moving food along and controlling digestive juices. The vagus and sympathetic nerves adjust its activity.',
  funcs:['Moves food through the gut in waves','Controls digestive juices and blood flow to the gut','Senses stretch and chemicals in the gut','Talks with the brain through the vagus nerve'],
  damage:'Problems here can cause severe constipation and other movement disorders of the gut. In Hirschsprung disease, part of the colon is born without these nerve cells.',
  fact:'Often called the \u201csecond brain,\u201d it contains hundreds of millions of neurons, more than the spinal cord.',
  view:{az:70,el:5}, at:[0,0.4,0.05], zoom:0.45},
 {id:'n_brachial',kind:'nerve',mode:'nerves',group:'Arms',name:'Brachial Plexus',short:'Brachial plexus',color:'#ffd54f',
  where:'Network of nerves running from the lower neck through the armpit',
  summary:'Five spinal nerves from the lower neck and upper chest merge and re-sort here into the nerves of the arm.',
  funcs:['Gives rise to the axillary, musculocutaneous, median, ulnar and radial nerves','Supplies the shoulder muscles','Controls movement and feeling in the whole arm'],
  damage:'Stretching injuries from falls, sports or a difficult birth can cause arm weakness or numbness.',
  fact:'A \u201cstinger\u201d in football is a brief stretch of this nerve network that sends burning pain down one arm.',
  view:{az:60,el:15}, at:[0.25,1.3,0], zoom:0.3},
 {id:'n_axillary',kind:'nerve',mode:'nerves',group:'Arms',name:'Axillary Nerve',short:'Axillary nerve',color:'#ffab91',
  where:'Wraps around the back of the upper arm bone near the shoulder',
  summary:'Supplies the deltoid, the rounded shoulder muscle that lifts the arm out to the side, and the skin over it.',
  funcs:['Lifting the arm out to the side','Helping rotate the arm outward','Feeling over the outer shoulder'],
  damage:'Often injured in shoulder dislocations or fractures, causing weakness lifting the arm and a numb patch on the shoulder.',
  fact:'After a dislocation, doctors test the small patch of skin over the outer shoulder, nicknamed the \u201cregimental badge\u201d area, to check this nerve.',
  view:{az:30,el:10}, at:[0.45,1.2,0], zoom:0.25},
 {id:'n_musculo',kind:'nerve',mode:'nerves',group:'Arms',name:'Musculocutaneous Nerve',short:'Musculocutaneous nerve',color:'#80cbc4',
  where:'Runs through the front of the upper arm',
  summary:'Powers the biceps and the other muscles that bend the elbow, then continues as a skin nerve along the outer forearm.',
  funcs:['Bending the elbow','Helping turn the palm up','Feeling on the outer forearm'],
  damage:'Weakens elbow bending and leaves the outer forearm numb, though injury is uncommon.',
  fact:'Its name means \u201cmuscle and skin,\u201d because it supplies both.',
  view:{az:70,el:5}, at:[0.53,0.8,0], zoom:0.45},
 {id:'n_median',kind:'nerve',mode:'nerves',group:'Arms',name:'Median Nerve',short:'Median nerve',color:'#64b5f6',
  where:'Down the middle of the front of the arm into the palm',
  summary:'Bends the wrist and fingers, controls the thumb muscles, and carries feeling from the thumb, index, middle and half of the ring finger.',
  funcs:['Bending the wrist and fingers','Moving the thumb to grip and pinch','Feeling in the thumb side of the hand'],
  damage:'Carpal tunnel syndrome causes numbness and tingling in the thumb and first fingers and a weaker grip.',
  fact:'Carpal tunnel syndrome happens when this nerve is squeezed in a narrow tunnel of wrist bones and ligament.',
  view:{az:80,el:5}, at:[0.58,0.5,0], zoom:0.5},
 {id:'n_ulnar',kind:'nerve',mode:'nerves',group:'Arms',name:'Ulnar Nerve',short:'Ulnar nerve',color:'#f06292',
  where:'Along the inner arm, behind the elbow, to the little-finger side of the hand',
  summary:'Controls most of the small muscles in the hand used for fine movements, and carries feeling from the little finger and half of the ring finger.',
  funcs:['Fine finger movements','Spreading and closing the fingers','Feeling in the little-finger side of the hand'],
  damage:'Causes numbness in the ring and little fingers and a weak grip.',
  fact:'Hitting your \u201cfunny bone\u201d is really bumping this nerve where it runs just under the skin at the elbow.',
  view:{az:110,el:5}, at:[0.56,0.5,0], zoom:0.5},
 {id:'n_radial',kind:'nerve',mode:'nerves',group:'Arms',name:'Radial Nerve',short:'Radial nerve',color:'#aed581',
  where:'Wraps around the back of the upper arm to the outer forearm and back of the hand',
  summary:'Straightens the elbow, wrist and fingers, and carries feeling from the back of the hand.',
  funcs:['Straightening the elbow','Lifting the wrist and fingers','Feeling on the back of the hand'],
  damage:'Causes wrist drop, where the hand hangs and cannot be lifted at the wrist.',
  fact:'\u201cSaturday night palsy\u201d is radial nerve pressure from sleeping with an arm draped over a chair.',
  view:{az:15,el:5}, at:[0.58,0.6,0], zoom:0.5},
 {id:'n_lumbar',kind:'nerve',mode:'nerves',group:'Legs',name:'Lumbar Plexus',short:'Lumbar plexus',color:'#90caf9',
  where:'Network of nerves from the lower back, deep within the large hip muscle',
  summary:'Spinal nerves L1 to L4 merge here and form nerves to the lower belly, groin and front and inner thigh, including the femoral and obturator nerves.',
  funcs:['Forms the femoral and obturator nerves','Supplies the hip flexors and lower belly muscles','Feeling in the groin and front of the thigh'],
  damage:'Pressure or injury, for example from bleeding into the hip muscle, can weaken the hip and knee and numb the thigh.',
  fact:'It runs inside the psoas, the deep muscle that lifts your thigh when you climb stairs.',
  view:{az:70,el:5}, at:[0.1,0.35,-0.05], zoom:0.35},
 {id:'n_sacral',kind:'nerve',mode:'nerves',group:'Legs',name:'Sacral Plexus',short:'Sacral plexus',color:'#ce93d8',
  where:'Network on the back wall of the pelvis',
  summary:'Spinal nerves L4 to S4 merge here and form the sciatic nerve, the nerves to the buttock muscles, and the pudendal nerve to the pelvic floor.',
  funcs:['Forms the sciatic nerve','Supplies the buttock muscles','Supplies the pelvic floor and its sensation through the pudendal nerve'],
  damage:'Damage can weaken the leg and affect bladder, bowel and sexual function.',
  fact:'The sciatic nerve it forms is the largest nerve in the body.',
  view:{az:-110,el:5}, at:[0.08,0.1,-0.1], zoom:0.35},
 {id:'n_obturator',kind:'nerve',mode:'nerves',group:'Legs',name:'Obturator Nerve',short:'Obturator nerve',color:'#ffcc80',
  where:'Passes through an opening in the pelvic bone to the inner thigh',
  summary:'Supplies the inner thigh muscles that pull the legs together, and the skin of the inner thigh.',
  funcs:['Pulling the legs together','Steadying the hip when walking','Feeling on the inner thigh'],
  damage:'Can make it hard to bring the leg inward and cause inner-thigh numbness, sometimes after pelvic surgery or childbirth.',
  fact:'It is named after the obturator foramen, the largest opening in the skeleton, which it passes through.',
  view:{az:90,el:5}, at:[0.13,-0.25,0], zoom:0.45},
 {id:'n_femoral',kind:'nerve',mode:'nerves',group:'Legs',name:'Femoral Nerve',short:'Femoral nerve',color:'#4fc3f7',
  where:'From the lower back through the groin to the front of the thigh',
  summary:'Straightens the knee, helps lift the thigh, and carries feeling from the front of the thigh and, through a long branch, the inner leg.',
  funcs:['Straightening the knee','Helping lift the thigh','Feeling in the front of the thigh and inner leg'],
  damage:'Can make the knee buckle, make stairs difficult and leave the front of the thigh numb.',
  fact:'The knee-jerk reflex your doctor tests with a little hammer travels through this nerve.',
  view:{az:80,el:5}, at:[0.17,-0.5,0], zoom:0.6},
 {id:'n_sciatic',kind:'nerve',mode:'nerves',group:'Legs',name:'Sciatic Nerve',short:'Sciatic nerve',color:'#ffb74d',
  where:'From the lower back through the buttock and down the back of the thigh',
  summary:'The largest nerve in the body. It controls the muscles at the back of the thigh and, through its two branches, everything below the knee.',
  funcs:['Bending the knee','Supplying the lower leg and foot through its branches','Feeling in much of the leg and foot'],
  damage:'Sciatica is pain that shoots from the buttock down the leg, often from a pinched nerve root in the lower back.',
  fact:'At its widest it is roughly as thick as your thumb.',
  view:{az:-110,el:5}, at:[0.18,-0.4,0], zoom:0.6},
 {id:'n_tibial',kind:'nerve',mode:'nerves',group:'Legs',name:'Tibial Nerve',short:'Tibial nerve',color:'#ba68c8',
  where:'Behind the knee and calf, behind the inner ankle and into the sole',
  summary:'Controls the calf muscles that point the foot and push off when you walk, moves the toes, and carries feeling from the sole.',
  funcs:['Pointing the foot and pushing off','Curling the toes','Feeling in the sole of the foot'],
  damage:'Causes a weak push-off and numbness in the sole of the foot.',
  fact:'Pressure behind the inner ankle causes tarsal tunnel syndrome, the foot\u2019s version of carpal tunnel.',
  view:{az:-120,el:5}, at:[0.2,-1.4,0], zoom:0.5},
 {id:'n_fibular',kind:'nerve',mode:'nerves',group:'Legs',name:'Common Fibular Nerve',short:'Fibular nerve',color:'#9ccc65',
  where:'Wraps around the outside of the knee to the front of the shin and top of the foot',
  summary:'Also called the peroneal nerve. It lifts the foot and toes, turns the foot outward, and carries feeling from the top of the foot.',
  funcs:['Lifting the foot and toes','Turning the foot outward','Feeling on the top of the foot'],
  damage:'Causes foot drop, where the toes drag when walking.',
  fact:'It lies just under the skin at the outer knee, so crossing your legs for a long time can make your foot fall asleep.',
  view:{az:30,el:5}, at:[0.22,-1.4,0], zoom:0.5},
 {id:'sec_cns',kind:'section',mode:'sections',group:'Main parts',name:'Central Nervous System (CNS)',short:'Central (CNS)',color:'#f4a7b9',
  parent:null, children:[],
  where:'Brain and spinal cord',
  summary:'The command center. The brain and spinal cord receive information from the peripheral nerves, process it, and send instructions back out. Messages flow both ways between the CNS and the peripheral nervous system.',
  funcs:['Receives and interprets messages from the body','Thinks, decides and stores memories','Sends commands out through the peripheral nerves','Runs fast reflexes in the spinal cord'],
  damage:'Stroke, head injury or spinal cord injury can affect thinking, feeling and movement. Nerve cells in the CNS regrow very poorly, so recovery is often limited.',
  fact:'The CNS is protected three ways: by bone (the skull and spine), by membranes called meninges, and by a cushion of cerebrospinal fluid.',
  view:{az:-120,el:10}, at:[0,1.15,-0.05], zoom:0.65},
 {id:'sec_pns',kind:'section',mode:'sections',group:'Main parts',name:'Peripheral Nervous System (PNS)',short:'Peripheral (PNS)',color:'#ffcf56',
  parent:null, children:['sec_sensory','sec_motor'],
  where:'Nerves of the body, outside the brain and spinal cord',
  summary:'The network of nerves that connects the central nervous system to every part of the body. It carries messages both ways: sensations in, commands out.',
  funcs:['Links the brain and spinal cord to the skin, muscles and organs','Includes 12 pairs of cranial nerves and 31 pairs of spinal nerves','Splits into a sensory division and a motor division'],
  damage:'Peripheral neuropathy can cause numbness, tingling, burning pain or weakness, often starting in the hands and feet. Diabetes is a common cause.',
  fact:'Unlike nerves in the brain and spinal cord, damaged peripheral nerves can slowly regrow, at roughly 1 mm a day.',
  view:{az:70,el:6}, zoom:1},
 {id:'sec_sensory',kind:'section',mode:'sections',group:'Divisions of the PNS',name:'Sensory Division',short:'Sensory',color:'#64b5f6',
  parent:'sec_pns', children:[],
  where:'Sensory fibers inside the peripheral nerves',
  badge:'Signals in this view flow inward, toward the brain and spinal cord.',
  summary:'Carries messages from the sense organs and internal organs to the CNS.',
  funcs:['Touch, pain, temperature and pressure from the skin','Body position from muscles and joints','Sight, hearing, taste and smell from the sense organs','Signals from internal organs, like a full stomach'],
  damage:'Can cause numbness, tingling, or loss of the sense of where your limbs are, which makes balance harder.',
  fact:'Most nerves are mixed: the same nerve carries sensory fibers in and motor fibers out, like a two-way cable.',
  view:{az:70,el:6}, zoom:1},
 {id:'sec_motor',kind:'section',mode:'sections',group:'Divisions of the PNS',name:'Motor Division',short:'Motor',color:'#ef5350',
  parent:'sec_pns', children:['sec_autonomic','sec_somatic'],
  where:'Motor fibers inside the peripheral nerves',
  badge:'Signals in this view flow outward, away from the brain and spinal cord.',
  summary:'Carries messages from the CNS to internal organs, glands and muscles.',
  funcs:['Sends commands to muscles for movement','Controls the heart, gut and other organs','Signals glands, such as sweat glands','Splits into the autonomic and somatic systems'],
  damage:'Can cause weakness, muscle wasting or paralysis, or trouble with automatic functions like blood pressure and digestion.',
  fact:'A single motor nerve cell in your spinal cord can reach all the way to your foot, more than a meter long in a tall person.',
  view:{az:70,el:6}, zoom:1},
 {id:'sec_autonomic',kind:'section',mode:'sections',group:'Divisions of the motor division',name:'Autonomic Nervous System',short:'Autonomic',color:'#ab47bc',
  parent:'sec_motor', children:['sec_sympathetic','sec_parasympathetic'],
  where:'Sympathetic chain, vagus nerve and other nerves to the organs',
  summary:'Carries messages to organs and glands without you having to think about it. It manages heartbeat, digestion, sweating and more.',
  funcs:['Heart rate and blood pressure','Digestion','Breathing rate and airway size','Sweating, pupil size and body temperature'],
  damage:'Problems here can cause dizziness on standing, an abnormal heart rate, sweating problems and digestive trouble.',
  fact:'The word autonomic means self-governing, because this system runs largely on its own.',
  view:{az:40,el:6}, at:[0,0.95,0], zoom:0.65},
 {id:'sec_somatic',kind:'section',mode:'sections',group:'Divisions of the motor division',name:'Somatic Nervous System',short:'Somatic',color:'#5c6bc0',
  parent:'sec_motor', children:[],
  where:'Nerves to the skeletal muscles throughout the body',
  summary:'Carries messages to the muscles under voluntary control, the ones you move on purpose, like walking, writing or smiling.',
  funcs:['Voluntary movement of skeletal muscles','Posture and balance adjustments','Reflexes in skeletal muscle, like the knee jerk'],
  damage:'Can weaken or paralyze specific muscles, for example foot drop when the fibular nerve is injured.',
  fact:'A somatic command travels on a single nerve cell from the spinal cord straight to the muscle, which helps make it fast.',
  view:{az:70,el:6}, zoom:1},
 {id:'sec_sympathetic',kind:'section',mode:'sections',group:'Divisions of the autonomic system',name:'Sympathetic Division',short:'Sympathetic',color:'#ff8a65',
  parent:'sec_autonomic', children:[],
  where:'Chain of ganglia alongside the spine',
  summary:'Prepares the body for emergencies, the fight-or-flight response: the heart speeds up, airways widen, pupils grow and energy is released.',
  funcs:['Speeds up the heart','Widens the airways and pupils','Releases stored sugar for energy','Slows digestion','Triggers sweating'],
  damage:'Disruption can cause Horner\u2019s syndrome, poor blood pressure control on standing, or abnormal sweating.',
  fact:'It also tells the adrenal glands to release adrenaline into the blood, which keeps the emergency response going.',
  view:{az:20,el:5}, at:[0,0.85,-0.05], zoom:0.6},
 {id:'sec_parasympathetic',kind:'section',mode:'sections',group:'Divisions of the autonomic system',name:'Parasympathetic Division',short:'Parasympathetic',color:'#4dd0e1',
  parent:'sec_autonomic', children:[],
  where:'Mainly the vagus nerve, plus a few other cranial nerves and the lowest spinal nerves',
  summary:'Controls the body during nonemergencies, the rest-and-digest state. It slows the heart, helps digestion and lets the body recover. The vagus nerve carries most of its signals.',
  funcs:['Slows the heart','Stimulates digestion and saliva','Narrows the pupils for close vision','Helps the bladder empty'],
  damage:'Problems can cause a fast resting heart rate, dry mouth, slow digestion and bladder trouble.',
  fact:'Besides the vagus, its fibers leave from a few other cranial nerves and from the lowest part of the spinal cord.',
  view:{az:60,el:5}, at:[0,1.1,0], zoom:0.6},
 {id:'sc_dhorn',kind:'sc',mode:'spine',sv:'cross',group:'Gray matter',name:'Dorsal Horn',short:'Dorsal (back) horn',color:'#b39ddb',
  where:'Back wings of the gray matter butterfly',
  summary:'Receives incoming sensory signals, especially pain, temperature and crude touch. Here they are processed and passed on to the brain or to reflex circuits.',
  funcs:['Receives pain and temperature signals','Filters pain signals, acting as a gate','Relays sensations up to the brain','Feeds reflex circuits'],
  damage:'Damage causes loss of feeling in the area that segment serves.',
  fact:'Rubbing a bumped elbow eases the pain partly because touch signals quiet pain signals here, an idea called the gate control theory.',
  view:{az:40,el:45},at:[0.15,0.4,-0.2],zoom:0.6},
 {id:'sc_vhorn',kind:'sc',mode:'spine',sv:'cross',group:'Gray matter',name:'Ventral Horn',short:'Ventral (front) horn',color:'#7e57c2',
  where:'Front wings of the gray matter butterfly',
  summary:'Holds the motor neurons whose fibers leave the cord and make skeletal muscles contract. They are the final step for every voluntary movement and reflex.',
  funcs:['Sends commands to skeletal muscles','Final step of every voluntary movement','Carries out reflexes','Inner (medial) groups control the trunk; outer (lateral) groups control the limbs'],
  damage:'Loss of these motor neurons, as in ALS or polio, causes weakness, muscle wasting and twitching.',
  fact:'They are largest in the cervical and lumbar enlargements, which control the arms and legs.',
  view:{az:70,el:45},at:[0.2,0.4,0.2],zoom:0.6},
 {id:'sc_lhorn',kind:'sc',mode:'spine',sv:'cross',group:'Gray matter',name:'Lateral Horn',short:'Lateral (side) horn',color:'#f48fb1',
  where:'Small side wings, present only from T1 to L2',
  summary:'Contains the first neurons of the sympathetic nervous system, which prepares the body for action. Shown here because this is a thoracic segment.',
  funcs:['Starts fight-or-flight signals','Controls blood vessels, sweat glands and heart rate through the sympathetic chain'],
  damage:'High spinal injuries cut these neurons off from the brain, which can cause low blood pressure or dangerous blood pressure spikes called autonomic dysreflexia.',
  fact:'A similar cluster in segments S2\u2013S4, without a visible horn, starts the parasympathetic signals for the bladder and bowel.',
  view:{az:15,el:45},at:[0.3,0.4,0],zoom:0.55},
 {id:'sc_izone',kind:'sc',mode:'spine',sv:'cross',group:'Gray matter',name:'Intermediate Gray Matter',short:'Intermediate gray',color:'#a1887f',
  where:'Center of the butterfly, around the central canal',
  summary:'Holds interneurons that link incoming and outgoing signals and connect the two sides of the cord through the gray commissure.',
  funcs:['Connects incoming and outgoing signals','Coordinates the left and right sides','Helps generate rhythmic patterns like walking'],
  damage:'Damage near the center, as in syringomyelia, can cause a cape-like loss of pain and temperature across the shoulders.',
  fact:'Circuits here called central pattern generators can produce rhythmic stepping patterns, as shown in animal studies.',
  view:{az:55,el:55},at:[0,0.4,0],zoom:0.55},
 {id:'sc_canal',kind:'sc',mode:'spine',sv:'cross',group:'Gray matter',name:'Central Canal',short:'Central canal',color:'#4fc3f7',
  where:'Tiny channel in the middle of the cord',
  summary:'A narrow channel filled with cerebrospinal fluid. It continues upward into the fourth ventricle of the brain.',
  funcs:['Contains cerebrospinal fluid','Connects with the brain\u2019s ventricles'],
  damage:'In syringomyelia a fluid-filled cavity forms near it and slowly expands, damaging the pain fibers that cross there.',
  fact:'In many adults the canal is partly closed off, especially in the lower cord.',
  view:{az:55,el:55},at:[0,0.4,0],zoom:0.5},
 {id:'sc_sg',kind:'sc',mode:'spine',sv:'cross',group:'Gray matter',name:'Substantia Gelatinosa',short:'Substantia gelatinosa',color:'#e1bee7',
  where:'Cap of the dorsal horn (lamina II)',
  summary:'A pale, gel-like band at the tip of the dorsal horn where pain and temperature signals first arrive and are adjusted.',
  funcs:['First processing of pain and temperature','Pain gating by local neurons','A target of the body\u2019s natural painkillers'],
  damage:'Changes here can make pain signals stronger, contributing to chronic pain.',
  fact:'It is rich in opioid receptors, one reason morphine can act directly on the spinal cord.',
  view:{az:40,el:50},at:[0.17,0.45,-0.28],zoom:0.45},
 {id:'sc_clarke',kind:'sc',mode:'spine',sv:'cross',group:'Gray matter',name:'Clarke\u2019s Nucleus',short:'Clarke\u2019s nucleus',color:'#ff8a65',
  where:'Inner base of the dorsal horn, from C8 to L2',
  summary:'A column of large neurons that relays position information from the legs to the cerebellum through the dorsal spinocerebellar tract.',
  funcs:['Relays leg position information to the cerebellum','Supports smooth, coordinated walking'],
  damage:'It degenerates in Friedreich\u2019s ataxia, contributing to poor coordination.',
  fact:'It is also called the dorsal nucleus or nucleus dorsalis.',
  view:{az:40,el:55},at:[0.08,0.45,-0.1],zoom:0.45},
 {id:'sc_dcol',kind:'sc',mode:'spine',sv:'cross',group:'White matter',name:'Dorsal Column',short:'Dorsal (back) column',color:'#8fb8ff',
  where:'Back of the white matter, between the dorsal horns',
  summary:'Carries fine touch, vibration and the sense of body position up to the brain, on the same side the signals entered.',
  funcs:['Fine, detailed touch','Vibration','Body position (proprioception)'],
  damage:'Damage causes poor balance and clumsiness, especially in the dark, because you can no longer feel where your limbs are. Vitamin B12 deficiency can damage it.',
  fact:'Doctors test it with a tuning fork for vibration and by moving a toe up or down while your eyes are closed.',
  view:{az:40,el:45},at:[0.05,0.4,-0.25],zoom:0.6},
 {id:'sc_lcol',kind:'sc',mode:'spine',sv:'cross',group:'White matter',name:'Lateral Column',short:'Lateral (side) column',color:'#ffd59a',
  where:'Sides of the white matter',
  summary:'Contains the lateral corticospinal tract, the main pathway for voluntary movement, plus the pain and temperature pathway going up and tracts to the cerebellum.',
  funcs:['Voluntary movement commands (corticospinal tract)','Pain and temperature to the brain (spinothalamic tract)','Body position to the cerebellum (spinocerebellar tracts)'],
  damage:'Damage can cause weakness and stiffness below the injury on the same side and loss of pain and temperature on the opposite side.',
  fact:'The corticospinal fibers here have already crossed sides in the lower brainstem.',
  view:{az:15,el:40},at:[0.35,0.4,0],zoom:0.6},
 {id:'sc_vcol',kind:'sc',mode:'spine',sv:'cross',group:'White matter',name:'Ventral Column',short:'Ventral (front) column',color:'#b9f6ca',
  where:'Front of the white matter, beside the anterior median fissure',
  summary:'Carries tracts for posture and balance from the brainstem, part of the pain and crude touch pathway, and a smaller uncrossed movement tract.',
  funcs:['Posture and balance (vestibulospinal and reticulospinal tracts)','Crude touch and some pain signals','Neck and trunk movement (anterior corticospinal tract)'],
  damage:'Damage to the front of the cord (anterior cord syndrome) causes paralysis and loss of pain and temperature, while touch and position sense are kept.',
  fact:'The deep groove beside it, the anterior median fissure, holds the anterior spinal artery, which supplies the front two-thirds of the cord.',
  view:{az:80,el:40},at:[0.1,0.4,0.3],zoom:0.6},
 {id:'sc_t_grac',kind:'tract',mode:'spine',sv:'cross',group:'Tracts (white matter map)',name:'Fasciculus Gracilis',short:'Fasciculus gracilis',color:'#5c9dff',
  where:'Inner part of the dorsal column',
  summary:'Carries fine touch, vibration and position sense from the legs and lower body. Fibers from lower levels are added on the inside, so it lies closest to the midline.',
  funcs:['Fine touch and vibration from the legs and lower trunk','Position sense of the legs'],
  damage:'Damage causes unsteady walking and poor balance with the eyes closed, a positive Romberg test.',
  fact:'Gracilis means slender, because this bundle is thin.',
  view:{az:45,el:60},at:[0.03,0.45,-0.3],zoom:0.5},
 {id:'sc_t_cun',kind:'tract',mode:'spine',sv:'cross',group:'Tracts (white matter map)',name:'Fasciculus Cuneatus',short:'Fasciculus cuneatus',color:'#40c4ff',
  where:'Outer part of the dorsal column, present from about T6 upward',
  summary:'Carries fine touch, vibration and position sense from the arms and upper body. It exists only above about T6, where arm fibers enter, so this segment is shown as an upper thoracic one.',
  funcs:['Fine touch and vibration from the arms and upper trunk','Position sense of the arms and hands'],
  damage:'Damage makes fine hand tasks, like doing up buttons, hard without looking.',
  fact:'Cuneatus means wedge-shaped, describing its outline.',
  view:{az:45,el:60},at:[0.11,0.45,-0.3],zoom:0.5},
 {id:'sc_t_lcst',kind:'tract',mode:'spine',sv:'cross',group:'Tracts (white matter map)',name:'Lateral Corticospinal Tract',short:'Lateral corticospinal tract',color:'#ff7043',
  where:'Back part of the lateral column',
  summary:'The largest movement tract. About 85 to 90 percent of corticospinal fibers cross in the medulla and run down here to control the limbs, especially skilled hand and finger movements.',
  funcs:['Voluntary movement on the same side of the body below this level','Fine, skilled finger movements'],
  damage:'Damage causes weakness, stiffness and brisk reflexes on the same side below the injury, plus an upgoing big toe (Babinski sign).',
  fact:'Each corticospinal tract holds roughly a million nerve fibers.',
  view:{az:45,el:60},at:[0.29,0.45,-0.13],zoom:0.5},
 {id:'sc_t_acst',kind:'tract',mode:'spine',sv:'cross',group:'Tracts (white matter map)',name:'Anterior Corticospinal Tract',short:'Anterior corticospinal tract',color:'#ffab40',
  where:'Beside the anterior median fissure',
  summary:'Carries the 10 to 15 percent of corticospinal fibers that did not cross in the medulla. Most cross at their own level and control trunk and neck muscles.',
  funcs:['Movement of the trunk and neck','Posture adjustments during voluntary movement'],
  damage:'On its own, damage causes little noticeable weakness because trunk muscles receive input from both sides.',
  fact:'It usually extends only down to the upper thoracic cord.',
  view:{az:45,el:60},at:[0.04,0.45,0.3],zoom:0.5},
 {id:'sc_t_dsct',kind:'tract',mode:'spine',sv:'cross',group:'Tracts (white matter map)',name:'Dorsal Spinocerebellar Tract',short:'Dorsal spinocerebellar tract',color:'#ba68c8',
  where:'Outer edge of the lateral column, toward the back',
  summary:'Carries unconscious position and movement information from the leg and trunk muscles to the cerebellum on the same side, starting in Clarke\u2019s nucleus.',
  funcs:['Tells the cerebellum how the legs are moving','Helps keep movements smooth and coordinated'],
  damage:'Damage causes clumsy, uncoordinated leg movements, as in Friedreich\u2019s ataxia.',
  fact:'It is one of the fastest-conducting pathways in the nervous system.',
  view:{az:45,el:60},at:[0.43,0.45,-0.17],zoom:0.5},
 {id:'sc_t_vsct',kind:'tract',mode:'spine',sv:'cross',group:'Tracts (white matter map)',name:'Ventral Spinocerebellar Tract',short:'Ventral spinocerebellar tract',color:'#9575cd',
  where:'Outer edge of the lateral column, toward the front',
  summary:'Reports whole-limb movement and the activity of spinal circuits to the cerebellum. Its fibers cross in the cord and cross back in the cerebellum.',
  funcs:['Reports leg movement and spinal circuit activity to the cerebellum','Helps coordinate posture and walking'],
  damage:'Damage contributes to poor coordination of the legs.',
  fact:'Because its fibers cross twice, each side of the cerebellum still tracks the same side of the body.',
  view:{az:45,el:60},at:[0.47,0.45,0.1],zoom:0.5},
 {id:'sc_t_stt',kind:'tract',mode:'spine',sv:'cross',group:'Tracts (white matter map)',name:'Spinothalamic Tract (Anterolateral System)',short:'Spinothalamic tract',color:'#ef5350',
  where:'Front part of the lateral column',
  summary:'Carries pain, temperature and crude touch from the opposite side of the body up to the thalamus.',
  funcs:['Pain from the opposite side of the body','Temperature','Crude touch and pressure'],
  damage:'Damage causes loss of pain and temperature on the opposite side, starting a level or two below the injury.',
  fact:'Surgeons once cut this tract, an operation called cordotomy, to relieve severe pain that nothing else could treat.',
  view:{az:45,el:60},at:[0.38,0.45,0.15],zoom:0.5},
 {id:'sc_t_vrst',kind:'tract',mode:'spine',sv:'cross',group:'Tracts (white matter map)',name:'Vestibulospinal and Reticulospinal Tracts',short:'Vestibulo- and reticulospinal',color:'#26a69a',
  where:'Front of the ventral column',
  summary:'Carry signals from balance and posture centers in the brainstem that keep you upright and steady, mainly through trunk and leg muscles.',
  funcs:['Keeps the body upright against gravity','Adjusts posture during movement','Helps set muscle tone'],
  damage:'Damage can impair balance and posture and change muscle tone.',
  fact:'They work automatically, so you never have to think about staying upright.',
  view:{az:45,el:60},at:[0.16,0.45,0.36],zoom:0.5},
 {id:'sc_droot',kind:'sc',mode:'spine',sv:'cross',group:'Roots and nerves',name:'Dorsal Root',short:'Dorsal root',color:'#ffe082',
  where:'Back root entering the cord',
  summary:'Carries sensory signals into the cord. It forms from a row of small rootlets that enter the back of the cord.',
  funcs:['Brings touch, pain, temperature and position signals in','Sensory only'],
  damage:'Damage causes numbness in that root\u2019s strip of skin, its dermatome.',
  fact:'The rule that dorsal roots are sensory and ventral roots are motor is called the Bell\u2013Magendie law.',
  view:{az:20,el:30},at:[0.6,-0.1,-0.35],zoom:0.6},
 {id:'sc_drg',kind:'sc',mode:'spine',sv:'cross',group:'Roots and nerves',name:'Dorsal Root Ganglion',short:'Dorsal root ganglion',color:'#ffb74d',
  where:'Swelling on the dorsal root, in the opening between vertebrae',
  summary:'Holds the cell bodies of sensory neurons. Each has one long branch running out to the skin or muscle and another running into the cord.',
  funcs:['Houses the sensory nerve cell bodies','Its neurons carry sensations from the body and limbs into the cord'],
  damage:'The chickenpox virus can hide here for decades and later reactivate as shingles.',
  fact:'These neurons have a single stem that splits in two, a shape called pseudounipolar.',
  view:{az:20,el:25},at:[0.8,-0.12,-0.36],zoom:0.45},
 {id:'sc_vroot',kind:'sc',mode:'spine',sv:'cross',group:'Roots and nerves',name:'Ventral Root',short:'Ventral root',color:'#81d4fa',
  where:'Front root leaving the cord',
  summary:'Carries movement commands from the ventral horn out to the muscles and, from T1 to L2, sympathetic signals from the lateral horn.',
  funcs:['Carries movement commands out','Carries automatic signals out (T1\u2013L2 and S2\u2013S4)'],
  damage:'Damage weakens the muscles supplied by that root.',
  fact:'Ventral roots carry outgoing signals; incoming sensations use the dorsal root.',
  view:{az:70,el:20},at:[0.65,-0.12,0.2],zoom:0.6},
 {id:'sc_nerve',kind:'sc',mode:'spine',sv:'cross',group:'Roots and nerves',name:'Spinal Nerve and Rami',short:'Spinal nerve and rami',color:'#ffcf56',
  where:'Short trunk outside the cord where both roots join',
  summary:'The dorsal and ventral roots join into a short spinal nerve that carries both sensory and motor fibers. It soon splits into a dorsal ramus, to the back, and a larger ventral ramus, to the limbs and the front of the body.',
  funcs:['Mixed nerve: sensations in and commands out','Dorsal ramus: back muscles and skin','Ventral ramus: limbs and the front of the trunk, forming plexuses'],
  damage:'A pinched spinal nerve causes pain, numbness or weakness along its path.',
  fact:'The spinal nerve itself is only about a centimeter long before it divides.',
  view:{az:40,el:20},at:[1.3,-0.25,0],zoom:0.6},
 {id:'sc_symp',kind:'sc',mode:'spine',sv:'cross',group:'Roots and nerves',name:'Sympathetic Ganglion and Rami',short:'Sympathetic ganglion',color:'#ce93d8',
  where:'Bead on the sympathetic chain beside the vertebra',
  summary:'Sympathetic fibers leave through the ventral root and a white ramus, connect in this ganglion, then return through a gray ramus to travel with the spinal nerve to blood vessels and sweat glands.',
  funcs:['Relays fight-or-flight signals','Controls blood vessel width and sweating in the skin'],
  damage:'Damage to the neck section of the chain causes Horner\u2019s syndrome.',
  fact:'White rami look white because their fibers are wrapped in fatty myelin; gray rami are not.',
  view:{az:60,el:10},at:[1.15,-0.5,0.55],zoom:0.5},
 {id:'sc_blood',kind:'sc',mode:'spine',sv:'cross',group:'Blood supply',name:'Spinal Blood Supply',short:'Arteries and veins',color:'#e53935',
  where:'One anterior and two posterior spinal arteries, linked by rings and radicular arteries',
  summary:'The anterior spinal artery runs in the front groove and supplies about the front two-thirds of the cord. Two posterior spinal arteries supply the back third. Radicular arteries along the roots top up the supply, small arterial rings (the vasocorona) link them, and spinal veins (blue) drain the cord.',
  funcs:['Anterior spinal artery: front two-thirds of the cord','Posterior spinal arteries: dorsal columns and dorsal horns','Radicular arteries: reinforce the supply along the roots','Veins: drain blood into the venous plexus around the dura'],
  damage:'Blockage of the anterior spinal artery causes anterior cord syndrome: paralysis and loss of pain and temperature, while touch and position sense are spared.',
  fact:'The largest radicular artery, the artery of Adamkiewicz, usually enters on the left between T9 and T12. You can see it in the Whole cord view.',
  view:{az:70,el:20},at:[0.2,0,0.3],zoom:0.7},
 {id:'sc_pia',kind:'sc',mode:'spine',sv:'cross',group:'Coverings and bone',name:'Pia Mater',short:'Pia mater',color:'#f4a6ad',
  where:'Thin inner layer clinging to the cord',
  summary:'Clings to the surface of the cord. On each side it forms the denticulate ligaments, tooth-like bands that anchor the cord to the dura.',
  funcs:['Covers the cord surface','Anchors the cord sideways (denticulate ligaments)','Continues below the cord as the filum terminale'],
  damage:'It is usually inflamed together with the arachnoid in meningitis.',
  fact:'Surgeons use the denticulate ligaments as a landmark between the dorsal and ventral roots.',
  view:{az:10,el:25},at:[-0.5,0.1,0],zoom:0.6},
 {id:'sc_arachnoid',kind:'sc',mode:'spine',sv:'cross',group:'Coverings and bone',name:'Arachnoid Mater',short:'Arachnoid mater',color:'#e8eef6',
  where:'Thin middle layer just inside the dura',
  summary:'A delicate layer lining the dura. Beneath it is the subarachnoid space, filled with cerebrospinal fluid.',
  funcs:['Holds the cerebrospinal fluid around the cord','Forms a smooth lining inside the dura'],
  damage:'Long-term inflammation here (arachnoiditis) can cause chronic nerve pain.',
  fact:'It is called arachnoid, meaning spider-like, because of its fine web-like strands.',
  view:{az:10,el:25},at:[-0.55,0.1,0],zoom:0.6},
 {id:'sc_csf',kind:'sc',mode:'spine',sv:'cross',group:'Coverings and bone',name:'Cerebrospinal Fluid',short:'Spinal fluid (CSF)',color:'#7fc8f8',
  where:'Clear fluid in the subarachnoid space',
  summary:'Clear fluid that surrounds the cord, cushioning it and carrying nutrients and waste.',
  funcs:['Cushions the cord','Removes waste','Keeps pressure balanced'],
  damage:'A leak can cause headaches that get worse when sitting or standing.',
  fact:'A lumbar puncture samples this fluid from below the end of the cord.',
  view:{az:10,el:25},at:[-0.55,0.1,0],zoom:0.6},
 {id:'sc_dura',kind:'sc',mode:'spine',sv:'cross',group:'Coverings and bone',name:'Dura Mater',short:'Dura mater',color:'#c3cfe0',
  where:'Tough outer tube around the cord',
  summary:'A tough tube around the cord. Unlike in the skull, it is separated from the bone by the epidural space, which holds fat and veins.',
  funcs:['Protects the cord','Forms sleeves around the nerve roots','Encloses the dural sac down to about S2'],
  damage:'An abscess or bleeding in the epidural space can press on the cord and is an emergency.',
  fact:'An epidural during childbirth is given into the epidural space, just outside the dura.',
  view:{az:10,el:25},at:[-0.6,0,0],zoom:0.6},
 {id:'sc_vertebra',kind:'sc',mode:'spine',sv:'cross',group:'Coverings and bone',name:'Vertebra',short:'Vertebra (bone)',color:'#efe7d6',
  where:'The bony ring around the cord',
  summary:'The vertebral body sits in front and the arch behind, ending in the spinous process you can feel down your back. Spinal nerves leave through openings between neighboring vertebrae, as shown above this one.',
  funcs:['Protects the cord','Supports body weight','Forms the openings for spinal nerves'],
  damage:'Fractures or slipped discs can press on the cord or the nerve roots.',
  fact:'Adults have 33 vertebrae, but the sacral and coccygeal ones fuse, leaving 24 separate movable vertebrae.',
  view:{az:40,el:10},at:[0,-0.7,0],zoom:0.8},
 {id:'sc_disc',kind:'sc',mode:'spine',sv:'cross',group:'Coverings and bone',name:'Intervertebral Disc',short:'Intervertebral disc',color:'#d7ccc8',
  where:'Cushion between vertebral bodies, just in front of the nerve exit',
  summary:'A tough outer ring, the annulus fibrosus, surrounds a soft gel center, the nucleus pulposus (blue). Discs absorb shock and let the spine bend.',
  funcs:['Absorbs shock','Allows bending and twisting','Keeps space for the nerve openings'],
  damage:'A herniated disc can bulge backward and pinch a nerve root, causing pain, numbness or weakness, as in sciatica.',
  fact:'Discs lose water with age, which is one reason people get slightly shorter.',
  view:{az:50,el:15},at:[0,-0.48,1.1],zoom:0.6},
 {id:'sc_p_dcol',kind:'path',mode:'spine',sv:'cross',group:'Functions (pathways)',name:'Touch and Body Position Pathway',short:'Touch and position',color:'#4cc9f0',
  where:'Dorsal column pathway',
  summary:'Fine touch, vibration and position sense enter through the dorsal root and travel straight up the dorsal column on the same side, without stopping in the cord. The pathway crosses over later, in the brainstem.',
  funcs:['A receptor in the skin or a joint fires','The signal travels through the spinal nerve and dorsal root ganglion','It enters the cord through the dorsal root','It rises in the dorsal column on the same side','It crosses in the medulla, then reaches the thalamus and touch cortex'],
  damage:'Fine touch, vibration and position sense are lost on the same side, below the injury.',
  fact:'If one half of the cord is damaged (Brown-S\u00e9quard syndrome), position sense is lost on that side but pain sense on the other side, because the two pathways cross at different levels.',
  view:{az:45,el:25},at:[0.6,0.1,0],zoom:0.95,hFuncs:'How the signal travels',hDamage:'If this pathway is damaged',rel:['sc_dcol','sc_t_grac','sc_t_cun','sc_droot','sc_drg','sc_nerve']},
 {id:'sc_p_stt',kind:'path',mode:'spine',sv:'cross',group:'Functions (pathways)',name:'Pain and Temperature Pathway',short:'Pain and temperature',color:'#ff6b6b',
  where:'Spinothalamic pathway',
  summary:'Pain and temperature signals enter through the dorsal root and connect in the dorsal horn. The next neuron crosses to the opposite side right away, in front of the central canal, and rises in the front-side white matter.',
  funcs:['A pain or temperature receptor in the skin fires','The signal travels through the spinal nerve and dorsal root ganglion','It connects with a second neuron in the dorsal horn','That neuron crosses the midline in front of the central canal','It rises on the opposite side to the thalamus'],
  damage:'Pain and temperature are lost on the opposite side of the body, starting a level or two below the injury.',
  fact:'Because these fibers cross so close to the central canal, a cavity there (syringomyelia) can remove pain sense across both shoulders while touch remains.',
  view:{az:45,el:30},at:[0.4,0.1,0],zoom:0.95,hFuncs:'How the signal travels',hDamage:'If this pathway is damaged',rel:['sc_dhorn','sc_sg','sc_t_stt','sc_lcol','sc_vcol','sc_droot','sc_drg']},
 {id:'sc_p_cst',kind:'path',mode:'spine',sv:'cross',group:'Functions (pathways)',name:'Voluntary Movement Pathway',short:'Voluntary movement',color:'#ffd166',
  where:'Corticospinal pathway',
  summary:'Movement commands start in the motor cortex, cross sides in the lower brainstem, and travel down the lateral corticospinal tract. They connect with motor neurons in the ventral horn, whose fibers leave through the ventral root to the muscle.',
  funcs:['The motor cortex sends a command','It crosses sides in the medulla','It travels down the lateral column','It connects with a motor neuron in the ventral horn','The signal leaves through the ventral root and spinal nerve to the muscle'],
  damage:'Damage above the ventral horn causes weakness with stiffness and brisk reflexes. Damage to the ventral horn or nerve causes weakness with floppy, shrinking muscles.',
  fact:'Some of these fibers are among the longest cells in the body, running from the brain to the lower cord.',
  view:{az:45,el:25},at:[0.6,0.1,0],zoom:0.95,hFuncs:'How the signal travels',hDamage:'If this pathway is damaged',rel:['sc_lcol','sc_t_lcst','sc_vhorn','sc_vroot','sc_nerve']},
 {id:'sc_p_reflex',kind:'path',mode:'spine',sv:'cross',group:'Functions (pathways)',name:'Reflex Arc',short:'Reflex arc',color:'#80ed99',
  where:'Stretch reflex, such as the knee jerk',
  summary:'A sudden muscle stretch sends a signal in through the dorsal root that connects directly with a motor neuron in the ventral horn, which fires the same muscle. The cord handles it without waiting for the brain.',
  funcs:['A stretch receptor in the muscle fires','The signal passes the dorsal root ganglion and enters the cord','It connects directly with a motor neuron in the ventral horn','The motor neuron fires back out through the ventral root','The muscle contracts in a fraction of a second'],
  damage:'Reflexes become weak or absent when the nerve or ventral horn is damaged, and brisk when the pathways from the brain are damaged.',
  fact:'The knee jerk uses just one connection, a monosynaptic reflex, which is why it is so fast.',
  view:{az:45,el:25},at:[0.6,0.0,0],zoom:0.95,hFuncs:'How the signal travels',hDamage:'What changes reflexes',rel:['sc_drg','sc_droot','sc_vhorn','sc_vroot','sc_nerve']},
 {id:'sc_p_auto',kind:'path',mode:'spine',sv:'cross',group:'Functions (pathways)',name:'Automatic (Sympathetic) Pathway',short:'Automatic control',color:'#c77dff',
  where:'Lateral horn to the sympathetic chain',
  summary:'Signals from the brainstem and hypothalamus travel down to the lateral horn. Its neurons send fibers out the ventral root and white ramus to a sympathetic ganglion, where a second neuron sends signals through the gray ramus and spinal nerve to blood vessels and sweat glands.',
  funcs:['Brain centers send a signal down the cord','A lateral horn neuron fires (T1\u2013L2 only)','The fiber leaves through the ventral root and white ramus','It connects in the sympathetic ganglion','The gray ramus and spinal nerve carry it to blood vessels and sweat glands'],
  damage:'After high spinal injuries this system can misfire, causing autonomic dysreflexia, a dangerous rise in blood pressure.',
  fact:'Each sympathetic signal uses two neurons in a row, while a movement signal uses only one from cord to muscle.',
  view:{az:50,el:15},at:[0.8,-0.2,0.2],zoom:0.95,hFuncs:'How the signal travels',hDamage:'If this pathway is damaged',rel:['sc_lhorn','sc_vroot','sc_symp','sc_nerve']},
 {id:'sc_cervical',kind:'sc',mode:'spine',sv:'whole',group:'Whole cord',name:'Cervical Cord',short:'Cervical (C1\u2013C8)',color:'#64b5f6',
  where:'Neck section, inside vertebrae C1 to C7',
  summary:'Eight pairs of cervical nerves leave here. The cervical enlargement (C5\u2013T1) is wider because it holds the many nerve cells for the arms and hands, which form the brachial plexus. Segments C3\u2013C5 also supply the diaphragm.',
  funcs:['Controls the neck, shoulders, arms and hands','Supplies the diaphragm for breathing (C3\u2013C5)','Carries signals between the brain and everything below the neck'],
  damage:'An injury here can affect all four limbs (tetraplegia). Injuries at C3 or above can stop a person from breathing on their own.',
  fact:'There are 8 cervical nerves but only 7 cervical vertebrae: C1 to C7 leave above their vertebra, and C8 leaves below C7.',
  view:{az:15,el:5},at:[0,1.5,-0.06],zoom:0.35},
 {id:'sc_thoracic',kind:'sc',mode:'spine',sv:'whole',group:'Whole cord',name:'Thoracic Cord',short:'Thoracic (T1\u2013T12)',color:'#81c784',
  where:'Chest section, inside vertebrae T1 to about T10',
  summary:'Twelve pairs of thoracic nerves supply the chest and belly wall. This section is thinner, but its lateral horns (T1\u2013L2) start the sympathetic, fight-or-flight signals.',
  funcs:['Supplies the muscles between the ribs and the belly muscles','Feeling in the chest, back and belly','Sends sympathetic signals to organs, blood vessels and sweat glands'],
  damage:'An injury here can paralyze the legs and lower trunk (paraplegia) while the arms keep working.',
  fact:'Because the cord is shorter than the spine, the lower thoracic vertebrae already sit beside the lumbar and sacral cord segments.',
  view:{az:15,el:5},at:[0,1.1,-0.13],zoom:0.45},
 {id:'sc_lumbar',kind:'sc',mode:'spine',sv:'whole',group:'Whole cord',name:'Lumbar Cord',short:'Lumbar (L1\u2013L5)',color:'#ffb74d',
  where:'Lumbar enlargement, at about vertebrae T10 to T12',
  summary:'The lumbar enlargement holds the nerve cells for the legs and forms the lumbar plexus. It sits much higher than the lumbar vertebrae.',
  funcs:['Controls hip and knee movement','Feeling in the front of the legs','Forms the femoral and obturator nerves'],
  damage:'Damage weakens the legs and can affect reflexes such as the knee jerk.',
  fact:'The lumbar cord segments sit behind the lower thoracic vertebrae, not the lumbar ones.',
  view:{az:15,el:5},at:[0,0.76,-0.13],zoom:0.3},
 {id:'sc_sacral',kind:'sc',mode:'spine',sv:'whole',group:'Whole cord',name:'Sacral Cord',short:'Sacral (S1\u2013S5)',color:'#ba68c8',
  where:'Lowest part of the cord, at about vertebrae T12 to L1',
  summary:'The sacral segments control the lower legs and feet, and S2\u2013S4 run the bladder, bowel and sexual function through parasympathetic nerves.',
  funcs:['The calves and feet','Bladder and bowel control (S2\u2013S4)','Sexual function','Feeling in the seat area'],
  damage:'Damage can cause loss of bladder and bowel control and weakness in the feet.',
  fact:'The parasympathetic nerves for the bladder and bowel leave from S2 to S4.',
  view:{az:15,el:5},at:[0,0.68,-0.125],zoom:0.3},
 {id:'sc_conus',kind:'sc',mode:'spine',sv:'whole',group:'Whole cord',name:'Conus Medullaris and Filum Terminale',short:'Conus and filum',color:'#f06292',
  where:'Tapered end of the cord at vertebrae L1\u2013L2, with a thread to the tailbone',
  summary:'The cord narrows to a cone, the conus medullaris, which ends at about the L1\u2013L2 level in adults. A thread of pia, the filum terminale, anchors it to the tailbone.',
  funcs:['Holds the lowest sacral and coccygeal segments','Anchors the cord in place (filum terminale)'],
  damage:'Conus medullaris syndrome causes bladder, bowel and sexual problems, often with numbness in the seat area.',
  fact:'In newborns the cord ends lower, around L3, and rises to L1\u2013L2 as the spine grows faster than the cord.',
  view:{az:15,el:5},at:[0,0.4,-0.12],zoom:0.45},
 {id:'sc_cauda',kind:'sc',mode:'spine',sv:'whole',group:'Whole cord',name:'Cauda Equina',short:'Cauda equina',color:'#ffa94d',
  where:'Bundle of nerve roots below the end of the cord',
  summary:'Because the cord ends at L1\u2013L2, the roots of the lumbar, sacral and coccygeal nerves travel down inside the dural sac before leaving at their own vertebral levels. This bundle is the cauda equina.',
  funcs:['Carries the nerves for the legs','Bladder, bowel and sexual function','Feeling in the seat area'],
  damage:'Compression is an emergency: cauda equina syndrome causes numbness in the seat area, leg weakness and bladder or bowel problems.',
  fact:'Lumbar punctures are done at L3\u2013L4 or L4\u2013L5, below the cord, where a needle can pass these floating roots safely.',
  view:{az:15,el:5},at:[0,0.35,-0.12],zoom:0.45},
 {id:'sc_sac',kind:'sc',mode:'spine',sv:'whole',group:'Whole cord',name:'Dural Sac and Lumbar Cistern',short:'Dural sac',color:'#c3cfe0',
  where:'Tube of dura and arachnoid around the cord, ending at about S2',
  summary:'The dura and arachnoid form a sac that continues below the end of the cord to about S2. The fluid-filled space below the cord, the lumbar cistern, holds the cauda equina.',
  funcs:['Encloses the cord and cauda equina in cerebrospinal fluid','Creates a safe space to sample fluid'],
  damage:'A tear can leak fluid and cause headaches when sitting or standing.',
  fact:'Below S2 only the filum terminale continues, wrapped in a thin layer of dura, to the tailbone.',
  view:{az:15,el:5},at:[0,0.4,-0.12],zoom:0.45},
 {id:'sc_lp',kind:'sc',mode:'spine',sv:'whole',group:'Whole cord',name:'Lumbar Puncture Site',short:'Lumbar puncture site',color:'#90a4ae',
  where:'Between the L3 and L4 vertebrae',
  summary:'A needle placed here enters the lumbar cistern below the end of the cord to sample cerebrospinal fluid or give medicine. The floating roots of the cauda equina usually move aside.',
  funcs:['Testing spinal fluid for infections such as meningitis','Measuring fluid pressure','Giving spinal anesthesia'],
  damage:'The most common side effect is a headache when upright, from a small fluid leak.',
  fact:'A line between the tops of the hip bones usually crosses the spine at about L4, a landmark doctors use to find the spot.',
  view:{az:60,el:10},at:[0,0.47,-0.2],zoom:0.3},
 {id:'sc_wart',kind:'sc',mode:'spine',sv:'whole',group:'Whole cord',name:'Arteries of the Cord',short:'Spinal arteries',color:'#e53935',
  where:'Along the front of the whole cord',
  summary:'The anterior spinal artery runs the full length of the cord. It starts from branches of the two vertebral arteries at the top and is reinforced by radicular arteries, the biggest being the artery of Adamkiewicz.',
  funcs:['Supplies the front two-thirds of the cord all along its length','The artery of Adamkiewicz feeds the lower cord'],
  damage:'Because the lower cord depends heavily on the artery of Adamkiewicz, damage to it during aortic surgery can cause paralysis of the legs.',
  fact:'The artery of Adamkiewicz usually enters on the left side between T9 and T12 and makes a hairpin turn as it joins the anterior spinal artery.',
  view:{az:-20,el:5},at:[0,1.0,-0.1],zoom:0.5},
 {id:'sc_pl_cerv',kind:'sc',mode:'spine',sv:'whole',group:'Plexuses',name:'Cervical Plexus',short:'Cervical plexus (C1\u2013C4)',color:'#4dd0e1',
  where:'Formed by C1 to C4 in the neck',
  summary:'Supplies the skin and muscles of the neck. Together with C5 it forms the phrenic nerve to the diaphragm.',
  funcs:['Neck muscles and skin','Phrenic nerve to the diaphragm (C3\u2013C5)'],
  damage:'Damage to the phrenic nerve part can weaken breathing on one side.',
  fact:'The phrenic nerve starts in the neck because the diaphragm forms there in early development and later moves down.',
  view:{az:30,el:5},at:[0.2,1.53,-0.02],zoom:0.4},
 {id:'sc_pl_brach',kind:'sc',mode:'spine',sv:'whole',group:'Plexuses',name:'Brachial Plexus',short:'Brachial plexus (C5\u2013T1)',color:'#ffd54f',
  where:'Formed by C5 to T1, heading to the arm',
  summary:'Five spinal nerves merge and re-sort into the nerves of the arm and hand.',
  funcs:['Movement and feeling in the shoulder, arm and hand','Forms the axillary, musculocutaneous, median, ulnar and radial nerves'],
  damage:'Stretch injuries cause weakness or numbness in the arm, depending on which part is hurt.',
  fact:'Upper plexus injuries (C5\u2013C6) leave the arm hanging with the palm turned back, a pattern called Erb\u2019s palsy.',
  view:{az:30,el:5},at:[0.3,1.35,-0.03],zoom:0.4},
 {id:'sc_pl_lumb',kind:'sc',mode:'spine',sv:'whole',group:'Plexuses',name:'Lumbar Plexus',short:'Lumbar plexus (L1\u2013L4)',color:'#90caf9',
  where:'Formed by L1 to L4, inside the psoas muscle',
  summary:'Supplies the lower belly wall, groin and the front and inner thigh.',
  funcs:['Forms the femoral and obturator nerves','Hip flexing and knee straightening','Feeling in the front of the thigh'],
  damage:'Damage weakens hip flexing and knee straightening and numbs the thigh.',
  fact:'Its roots leave the spine through the lumbar openings, well below the cord segments they come from.',
  view:{az:30,el:5},at:[0.21,0.37,-0.05],zoom:0.4},
 {id:'sc_pl_sacr',kind:'sc',mode:'spine',sv:'whole',group:'Plexuses',name:'Sacral Plexus',short:'Sacral plexus (L4\u2013S4)',color:'#ce93d8',
  where:'Formed by L4 to S4 on the back wall of the pelvis',
  summary:'Forms the sciatic nerve, the nerves to the buttock, and the pudendal nerve to the pelvic floor.',
  funcs:['Forms the sciatic and pudendal nerves','Buttock, back of thigh, leg and foot','Pelvic floor control'],
  damage:'Damage can weaken the leg and affect bladder, bowel and sexual function.',
  fact:'The sciatic nerve it forms is the largest nerve in the body.',
  view:{az:30,el:5},at:[0.17,0.1,-0.1],zoom:0.4},
 {id:'d_alz',kind:'disease',mode:'diseases',group:'Simulated diseases',name:'Alzheimer\u2019s Disease',short:'Alzheimer\u2019s disease',color:'#c77dff',where:'',summary:'',funcs:[],damage:'',fact:'',view:{az:20,el:14}},
 {id:'d_pd',kind:'disease',mode:'diseases',group:'Simulated diseases',name:'Parkinson\u2019s Disease',short:'Parkinson\u2019s disease',color:'#ff9f45',where:'',summary:'',funcs:[],damage:'',fact:'',view:{az:20,el:14}},
 {id:'d_mig',kind:'disease',mode:'diseases',group:'Simulated diseases',name:'Migraine',short:'Migraine',color:'#4cc9f0',where:'',summary:'',funcs:[],damage:'',fact:'',view:{az:20,el:14}},
 {id:'se_all',kind:'sense',mode:'senses',group:'Overview',name:'How the Brain Puts the Senses Together',short:'Putting it together',color:'#7aa5ff',
  where:'Every sense, from receptors to the thalamus and cortex',
  summary:'The brain never receives a picture, a sound or a smell. It receives only patterns of electrical signals from millions of receptors. It turns them into one stable, meaningful experience of the world by sorting, combining and interpreting them.',
  funcs:[], hDamage:'When the senses disagree',
  damage:'When the senses send conflicting or missing information, the brain can be misled. Examples are motion sickness, phantom limb sensations after an amputation, and hallucinations that some people experience after long sensory deprivation.',
  fact:'Light, sound and touch signals reach the brain at slightly different speeds, yet the brain lines them up so that a hand clap looks, sounds and feels like a single event.',
  view:{az:50,el:15}, zoom:1},
 {id:'se_vision',kind:'sense',mode:'senses',group:'Senses of the head',name:'Vision (Sight)',short:'Vision',color:'#4cc9f0',
  where:'Eyes, with pathways to the back of the brain',
  summary:'Vision detects light. The eye focuses light onto the retina, where photoreceptor cells turn it into electrical signals. These travel through the optic nerves to the thalamus and on to the visual cortex at the back of the brain, which builds the picture you see.',
  funcs:[],
  damage:'Damage anywhere along the pathway causes vision loss whose pattern shows where the damage is. A damaged optic nerve affects one eye. A pituitary tumor pressing on the optic chiasm often removes the outer side of vision in both eyes. Damage behind the chiasm, as in a stroke, removes the same half of vision in both eyes.',
  fact:'Each eye has a blind spot where the optic nerve leaves, but you do not notice it, because the brain fills in the gap using the other eye and the surrounding scene.',
  view:{az:62,el:30}, at:[0,-0.15,0.12], zoom:0.85},
 {id:'se_hearing',kind:'sense',mode:'senses',group:'Senses of the head',name:'Hearing',short:'Hearing',color:'#ffd166',
  where:'Ears, with pathways through the brainstem to the temporal lobes',
  summary:'Hearing detects sound waves, tiny pressure changes in the air. The outer and middle ear collect and strengthen them, and the cochlea in the inner ear turns them into nerve signals. These travel through the brainstem and thalamus to the auditory cortex.',
  funcs:[],
  damage:'Damage to the hair cells or the nerve, often from loud noise or aging, causes permanent sensorineural hearing loss, sometimes with ringing in the ears (tinnitus). Damage to the auditory cortex on one side rarely causes deafness, because each ear sends signals to both sides of the brain.',
  fact:'The stapes in the middle ear is the smallest bone in the human body, only about 3 millimeters long.',
  view:{az:-55,el:32}, at:[0,-0.3,-0.12], zoom:0.82},
 {id:'se_balance',kind:'sense',mode:'senses',group:'Senses of the head',name:'Balance (Vestibular Sense)',short:'Balance',color:'#80ed99',
  where:'Inner ears, beside the cochlea, with pathways to the brainstem and cerebellum',
  summary:'The vestibular system senses head movement and which way is down. It sits in the inner ear beside the cochlea and keeps your eyes steady, your body upright and your sense of where you are in space.',
  funcs:[],
  damage:'Problems cause dizziness or vertigo (a false feeling of spinning), unsteadiness, and blurred vision when moving. A common cause is benign paroxysmal positional vertigo, when tiny crystals drift into a semicircular canal.',
  fact:'Astronauts often feel space sickness for the first few days, because in weightlessness the otolith organs no longer sense gravity, and their signals disagree with what the eyes see.',
  view:{az:-45,el:28}, at:[0.1,-0.38,-0.2], zoom:0.75},
 {id:'se_smell',kind:'sense',mode:'senses',group:'Senses of the head',name:'Smell (Olfaction)',short:'Smell',color:'#c77dff',
  where:'Roof of the nasal cavity, with pathways along the underside of the frontal lobes',
  summary:'Smell detects chemicals floating in the air. Receptor neurons high in the nose send signals to the olfactory bulb, and from there to emotion and memory areas. It is the only sense that reaches the cortex without first stopping in the thalamus.',
  funcs:[],
  damage:'Loss of smell (anosmia) can follow viral infections, nasal problems, or head injuries that tear the olfactory fibers at the cribriform plate. It reduces the enjoyment of food and the ability to notice smoke, gas leaks or spoiled food.',
  fact:'The genes for smell receptors form the largest gene family in the human genome, with about 400 working genes.',
  view:{az:55,el:-18}, at:[0.08,-0.25,0.45], zoom:0.7},
 {id:'se_taste',kind:'sense',mode:'senses',group:'Senses of the head',name:'Taste (Gustation)',short:'Taste',color:'#ff8fa3',
  where:'Tongue, palate and throat, with pathways to the brainstem and the insula',
  summary:'Taste detects chemicals dissolved in saliva. Taste buds on the tongue and in the throat send signals through three cranial nerves to the brainstem, then to the thalamus and the taste cortex in the insula.',
  funcs:[],
  damage:'True loss of taste (ageusia) is much less common than smell loss. Damage to the chorda tympani, for example during ear surgery or in Bell’s palsy, can change taste on the front of the tongue on one side.',
  fact:'Most people who say they have lost their sense of taste have actually lost their sense of smell, because flavor depends so much on smell.',
  view:{az:55,el:8}, at:[0.12,-0.5,0.25], zoom:0.85},
 {id:'se_touch',kind:'sense',mode:'senses',group:'Senses of the body',name:'Touch',short:'Touch',color:'#4f8df7',
  where:'Receptors in the skin, with pathways up the spinal cord to the touch cortex',
  summary:'Touch senses pressure, vibration, texture and stretching of the skin. Receptors in the skin send fast signals up the spinal cord to the brainstem, where they cross to the other side, then to the thalamus and the touch cortex.',
  funcs:[],
  damage:'Damage to a nerve causes numbness in the area it supplies. Damage to the dorsal columns, for example from vitamin B12 deficiency, impairs fine touch and vibration. A stroke in the touch cortex causes numbness on the opposite side of the body.',
  fact:'A fingertip can tell two points apart when they are only 2 to 3 millimeters apart. On the back, they must be several centimeters apart.',
  view:{az:150,el:25}, at:[-0.1,-0.25,-0.1], zoom:0.95,
  bview:{az:60,el:8}, bat:[0.3,0.65,0], bzoom:0.75},
 {id:'se_temp',kind:'sense',mode:'senses',group:'Senses of the body',name:'Temperature (Thermoception)',short:'Temperature',color:'#ff9f43',
  where:'Nerve endings in the skin, with pathways that cross in the spinal cord',
  summary:'Temperature sense tells warm from cold. Nerve endings in the skin contain ion channels that open at particular temperatures. Their signals cross in the spinal cord and travel to the thalamus, the insula and the touch cortex, and also to the hypothalamus, which controls body temperature.',
  funcs:[],
  damage:'Nerve damage, as in diabetes, can make it hard to feel temperature and raises the risk of burns. Damage to one side of the spinal cord removes temperature and pain sense on the opposite side of the body below the injury.',
  fact:'Menthol does not make things colder. It opens TRPM8, the same cold receptor that cool temperatures open, so mint feels cool.',
  view:{az:30,el:18}, at:[0.1,-0.25,0], zoom:0.95,
  bview:{az:115,el:8}, bat:[-0.3,0.65,0], bzoom:0.75},
 {id:'se_pain',kind:'sense',mode:'senses',group:'Senses of the body',name:'Pain (Nociception)',short:'Pain',color:'#ef476f',
  where:'Nerve endings in skin, muscles, joints and organs',
  summary:'Pain warns of damage. Nociceptors, nerve endings that respond to strong pressure, extreme heat or cold and harmful chemicals, send signals that cross in the spinal cord. Several brain areas then work out where it hurts and how bad it feels.',
  funcs:[],
  damage:'People born unable to feel pain (congenital insensitivity to pain) are often injured without noticing. Nerve damage can also cause neuropathic pain, a burning or shooting pain that happens without any injury.',
  fact:'The brain itself has no pain receptors, so some brain surgery can be done while the patient is awake and talking.',
  view:{az:150,el:22}, at:[-0.1,-0.15,0], zoom:0.95,
  bview:{az:65,el:6}, bat:[0.05,0,0], bzoom:1},
 {id:'se_proprio',kind:'sense',mode:'senses',group:'Senses of the body',name:'Body Position and Movement (Proprioception)',short:'Body position',color:'#06d6a0',
  where:'Sensors in muscles, tendons and joints',
  summary:'Proprioception tells you where your body parts are and how they are moving, even with your eyes closed. Sensors in muscles, tendons and joints send signals to the touch cortex and to the cerebellum, which uses them to coordinate movement.',
  funcs:[],
  damage:'Damage to large sensory nerves or the dorsal columns causes sensory ataxia: clumsy, unsteady movement that gets worse with the eyes closed (a positive Romberg test).',
  fact:'Doctors test position sense by gently moving your big toe up or down while your eyes are closed and asking which way it moved.',
  view:{az:-140,el:22}, at:[-0.1,-0.3,-0.25], zoom:0.95,
  bview:{az:115,el:6}, bat:[-0.05,0,0], bzoom:1},
 {id:'se_intero',kind:'sense',mode:'senses',group:'Senses of the body',name:'Internal Senses (Interoception)',short:'Internal senses',color:'#c5e04a',
  where:'Sensors in organs and blood vessels throughout the body',
  summary:'Interoception is the sense of the body’s inner state: heartbeat, breathing, hunger, fullness, thirst, the need to urinate and more. Sensors in organs and blood vessels send signals, mainly through the vagus nerve and the spinal cord, to the brainstem, hypothalamus and insula.',
  funcs:[],
  damage:'Damage to these nerves, as in diabetic autonomic neuropathy, can blunt warning signals. For example, a heart attack may cause little chest pain, and a person may not sense a full bladder.',
  fact:'About 80 percent of the fibers in the vagus nerve carry signals from the organs to the brain, not commands from the brain to the organs.',
  view:{az:40,el:12}, at:[0,-0.3,0], zoom:0.85,
  bview:{az:40,el:8}, bat:[0,0.25,0], bzoom:1},
 {id:'th_cerebrum',kind:'think',mode:'think',tv:'cerebrum',group:'Cerebrum',name:'The Cerebrum',short:'Cerebrum',color:'#7aa5ff',
  where:'The large, folded upper part of the brain, filling most of the skull',
  summary:'The cerebrum is the largest part of the brain, about 85 percent of its weight. Its wrinkled outer layer, the cerebral cortex, is where you think, plan, speak, see, feel and remember. Beneath it lie white-matter cables and deep clusters of nerve cells that link everything together.',
  funcs:['Conscious thought, reasoning and decisions','Language, reading and writing','Voluntary movement','Making sense of sight, sound, touch, taste and smell','Learning, memory and emotion'],
  damage:'Damage to the cerebrum, from a stroke, injury or disease, causes problems that depend on where it happens. It can affect movement or feeling on one side of the body, speech, vision, memory, personality or judgment.',
  fact:'If the cerebral cortex were spread out flat, it would cover about 2,000 to 2,500 square centimeters, roughly a 50 cm (20 inch) square. Folding lets it fit inside the skull, and about two thirds of it is hidden in the grooves.',
  view:{az:30,el:15}, zoom:1},
 {id:'th_hemispheres',kind:'think',mode:'think',tv:'cerebrum',group:'Cerebrum',name:'Left and Right Hemispheres',short:'Hemispheres',color:'#ff8fa3',
  where:'The two halves of the cerebrum, separated by a deep groove down the middle',
  summary:'The cerebrum is split into two hemispheres. Each one mainly controls and feels the opposite side of the body. They look alike, but some skills lean to one side, and they share information constantly through the corpus callosum.',
  funcs:['Each hemisphere moves and feels the opposite side of the body','The left side usually leads for language, speech and grammar','The right side usually leads for spatial attention, recognizing faces and reading tone of voice','Both work together on almost every task'],
  damage:'A stroke in one hemisphere often causes weakness and numbness on the opposite side of the body. Left-sided damage often affects language. Right-sided damage can cause a person to ignore the left side of space (neglect).',
  fact:'The idea that people are “left-brained” or “right-brained” is a myth. A large brain-scan study found no evidence that some people use one hemisphere more than the other overall.',
  view:{az:-110,el:52}, zoom:1},








 {id:'th_association',kind:'think',mode:'think',tv:'cerebrum',inner:true,group:'Cerebrum: white matter',name:'Association Fibers',short:'Association fibers',color:'#2ec4b6',badge:'White matter, shown in X-ray view',
  where:'White-matter cables inside each hemisphere, linking one area of cortex to another',
  summary:'Association fibers are bundles of nerve fibers that connect different areas within the same hemisphere. They let the language areas, memory areas and attention areas share information and work as networks.',
  funcs:['Linking the language areas (arcuate fasciculus)','Connecting the frontal and parietal lobes for attention and movement (superior longitudinal fasciculus)','Linking the frontal lobe to the temporal lobe for emotion and memory (uncinate fasciculus)','Carrying visual information forward for recognition (inferior longitudinal fasciculus)'],
  damage:'Damage to the arcuate fasciculus can cause conduction aphasia: a person understands and speaks fairly well but has great trouble repeating what they hear.',
  fact:'All the white-matter fibers in an adult brain laid end to end would stretch an estimated 150,000 to 180,000 kilometers, enough to circle the Earth about four times.',
  view:{az:10,el:12}, at:[0.2,0.05,0], zoom:0.85},
 {id:'th_commissural',kind:'think',mode:'think',tv:'cerebrum',inner:true,group:'Cerebrum: white matter',name:'Commissural Fibers',short:'Commissural fibers',color:'#f2c14e',badge:'White matter, shown in X-ray view',
  where:'Fibers crossing the midline, mainly through the corpus callosum',
  summary:'Commissural fibers link the left and right hemispheres. The corpus callosum is by far the largest, with about 200 million fibers. The smaller anterior commissure links parts of the temporal lobes.',
  funcs:['Sharing information between the two hemispheres','Coordinating the two hands','Joining the left and right halves of what you see','Letting the language side name things felt by the left hand'],
  damage:'If the corpus callosum is cut, as was once done to treat severe epilepsy, the hemispheres work more separately. A person may be unable to name an object held only in the left hand.',
  fact:'Roger Sperry won a Nobel Prize in 1981 partly for “split-brain” studies, which showed what each hemisphere can do on its own.',
  view:{az:90,el:45}, at:[0,0.25,0], zoom:0.85},
 {id:'th_projection',kind:'think',mode:'think',tv:'cerebrum',inner:true,group:'Cerebrum: white matter',name:'Projection Fibers',short:'Projection fibers',color:'#ff9f1c',badge:'White matter, shown in X-ray view',
  where:'Fibers fanning from the cortex down through the internal capsule to the brainstem',
  summary:'Projection fibers connect the cortex with the rest of the nervous system. They fan out under the cortex (the corona radiata), funnel through a narrow band called the internal capsule, and continue down into the brainstem and spinal cord.',
  funcs:['Carrying movement commands down to the brainstem and spinal cord','Bringing sensory signals up from the thalamus','Linking the cortex with the basal ganglia','Two-way loops between the cortex and the thalamus'],
  damage:'Because so many fibers pass through the small internal capsule, even a tiny stroke there can weaken the whole opposite side of the body.',
  fact:'Each corticospinal tract, which carries commands for skilled movement, holds about a million nerve fibers.',
  view:{az:80,el:15}, at:[0,0.1,0], zoom:0.85},
 {id:'th_loop',kind:'think',mode:'think',tv:'cerebrum',inner:true,group:'Cerebrum: white matter',name:'Cerebrum–Cerebellum Loop',short:'Cerebrum–cerebellum loop',color:'#e879f9',badge:'Pathway, shown in X-ray view',
  where:'From the cortex down to the pons, into the cerebellum, and back up through the thalamus',
  summary:'The cerebrum and cerebellum work together constantly, but never through a direct cable. The cortex sends its plans down to the pons, which passes them into the cerebellum. The cerebellum sends its corrections up to the thalamus, which passes them back to the cortex.',
  funcs:['Lets the cerebellum check and fine-tune movements the cortex plans','Helps time and smooth skilled sequences, such as writing or playing an instrument','Supports learning new skills through practice','Also links the cerebellum with planning, language and attention areas'],
  damage:'Damage anywhere along the loop causes clumsiness and poor coordination. A small stroke in the pons can cause both weakness and clumsiness on one side (ataxic hemiparesis), and damage to the cerebellum’s outflow can cause tremor.',
  fact:'After a stroke in one side of the cerebrum, the cerebellum on the opposite side often becomes less active too, because it has lost its input through this loop. This is called crossed cerebellar diaschisis.',
  view:{az:28,el:-4}, at:[0,-0.2,-0.22], zoom:0.95},
 {id:'th_neocortex',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex',name:'The Neocortex',short:'Neocortex',color:'#4cc9f0',
  where:'The six-layered outer sheet covering most of the cerebrum, 2 to 4 mm thick',
  summary:'The neocortex makes up about 90 percent of the cerebral cortex. Everywhere it has the same basic plan: six layers of nerve cells, wired into vertical columns. This model shows a tiny block of it, about 2.5 mm deep, greatly enlarged.',
  funcs:['Perception: building sights, sounds and touch into meaning','Thought, language and planning','Voluntary movement','Learning by strengthening and adjusting connections'],
  damage:'Problems in how the neocortex forms or is wired can cause epilepsy, learning difficulties and other conditions. Damage in adulthood, as in a stroke or dementia, removes the abilities of the area affected.',
  fact:'The name means “new cortex,” a historical label. It is also called the isocortex, meaning “same cortex,” because it has the same six-layer plan almost everywhere.',
  view:{az:35,el:14}, zoom:1},
 {id:'th_l1',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: six layers',name:'Layer I: Molecular Layer',short:'Layer I',color:'#c5f6fa',
  where:'The outermost layer, just under the pia mater',
  summary:'Layer I has very few nerve cells. It is a dense mat of dendrite tips reaching up from pyramidal cells below, and of axons arriving from other areas and from the thalamus. Here signals from many sources meet and adjust activity in the layers below.',
  funcs:['Where the top branches (tufts) of pyramidal cells receive input','Receives feedback from higher brain areas','Adjusts how strongly cells below respond'],
  damage:'Problems in the outer layers during development, for example when nerve cells overshoot their place, are linked to some forms of cortical malformation and epilepsy.',
  fact:'Signals arriving at the very top of a pyramidal cell in layer I can combine with signals at its base to make the cell fire a powerful burst.',
  view:{az:35,el:30}, at:[0,0.82,0], zoom:0.6},
 {id:'th_l2',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: six layers',name:'Layer II: External Granular Layer',short:'Layer II',color:'#99e9f2',
  where:'The second layer from the surface',
  summary:'Layer II is packed with small pyramidal cells and some small round (granule) cells. Together with layer III, it links one area of cortex to other areas nearby.',
  funcs:['Communication between nearby cortical areas','Combining information within the column','Learning new associations'],
  damage:'Some of the earliest changes of Alzheimer’s disease appear in layer II of the entorhinal cortex, a memory gateway in the temporal lobe.',
  fact:'Layers II and III are often studied together and called “layer 2/3,” because their cells and connections are so similar.',
  view:{az:35,el:22}, at:[0,0.67,0], zoom:0.6},
 {id:'th_l3',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: six layers',name:'Layer III: External Pyramidal Layer',short:'Layer III',color:'#66d9e8',
  where:'A thick layer in the upper half of the cortex',
  summary:'Layer III holds medium-sized pyramidal cells whose axons travel to other parts of the cortex, including across the corpus callosum to the other hemisphere. It is the main “talking to other areas” layer.',
  funcs:['Connections to other cortical areas in the same hemisphere','Connections to the other hemisphere through the corpus callosum','Passing processed signals down to layer V'],
  damage:'Layer III is especially thick in association areas that combine information. Thinning of these upper layers has been reported in several psychiatric and neurological conditions.',
  fact:'Pyramidal cells in layer III can each receive thousands of connections on tiny dendrite bumps called spines.',
  view:{az:35,el:16}, at:[0,0.4,0], zoom:0.65},
 {id:'th_l4',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: six layers',name:'Layer IV: Internal Granular Layer',short:'Layer IV',color:'#ffd43b',
  where:'The middle layer of the cortex',
  summary:'Layer IV is the main input layer. Signals from the thalamus arrive here, mostly onto small spiny stellate cells, which pass them up and down within the column.',
  funcs:['Receives sensory signals relayed by the thalamus','Spiny stellate cells spread the signal within the column','Thick in sensory areas, very thin in the motor cortex'],
  damage:'Damage to the thalamic fibers that end here cuts the cortex off from the senses for that area, even if the cortex itself is healthy.',
  fact:'In the primary visual cortex, layer IV is so rich in incoming fibers that it forms a white stripe you can see without a microscope, called the stria of Gennari.',
  view:{az:35,el:12}, at:[0,0.12,0], zoom:0.6},
 {id:'th_l5',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: six layers',name:'Layer V: Internal Pyramidal Layer',short:'Layer V',color:'#ffa94d',
  where:'A thick layer in the lower half of the cortex',
  summary:'Layer V holds the largest pyramidal cells. It is the main output layer, sending commands out of the cortex to the basal ganglia, brainstem and spinal cord.',
  funcs:['Main output to the basal ganglia, brainstem and spinal cord','Betz cells in the motor cortex send commands for movement','Large cells combine input from every layer'],
  damage:'Loss of the large layer V cells of the motor cortex is a key feature of amyotrophic lateral sclerosis (ALS), causing weakness and stiffness.',
  fact:'Betz cells, giant pyramidal cells in layer V of the motor cortex, have cell bodies up to about 0.1 mm across, among the largest in the brain.',
  view:{az:35,el:10}, at:[0,-0.15,0], zoom:0.65},
 {id:'th_l6',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: six layers',name:'Layer VI: Multiform Layer',short:'Layer VI',color:'#f783ac',
  where:'The deepest layer, just above the white matter',
  summary:'Layer VI contains cells of many shapes. Its pyramidal cells send signals back to the thalamus, adjusting what information the thalamus sends up to the cortex.',
  funcs:['Feedback to the thalamus','Tuning how strongly sensory signals are passed on','Linking the cortex with the white matter below'],
  damage:'Problems in the loop between layer VI and the thalamus have been linked to certain seizures, such as absence seizures.',
  fact:'There are many more fibers running from the cortex back down to the thalamus than up from the thalamus to the cortex.',
  view:{az:35,el:8}, at:[0,-0.52,0], zoom:0.6},
 {id:'th_wm',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: six layers',name:'White Matter',short:'White matter',color:'#adb5bd',
  where:'Below layer VI, under the gray matter of the cortex',
  summary:'Under the six layers lies white matter: millions of axons wrapped in myelin, a fatty insulation that makes signals travel much faster. These cables carry signals to and from the cortex.',
  funcs:['Fast signal highways between brain areas','Myelin is made by cells called oligodendrocytes','Connects the cortex with the thalamus, basal ganglia, brainstem and spinal cord'],
  damage:'Multiple sclerosis damages myelin, slowing or blocking signals. Depending on where the damage is, it can affect vision, feeling, strength, balance or thinking.',
  fact:'Myelin can make a signal travel up to about 100 times faster, more than 100 meters per second in the largest fibers.',
  view:{az:35,el:5}, at:[0,-0.9,0], zoom:0.65},
 {id:'th_pyramidal',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: cells and circuits',name:'Pyramidal Neurons',short:'Pyramidal cells',color:'#4c6ef5',
  where:'In layers II, III, V and VI',
  summary:'Pyramidal neurons are the main cells of the neocortex, with a cone-shaped cell body. A long apical dendrite climbs toward the surface and shorter basal dendrites spread around the base. Their axons carry the cortex’s output.',
  funcs:['Excite other cells using the chemical glutamate','Collect thousands of inputs on dendritic spines','Send the cortex’s output to other areas, the thalamus, the basal ganglia and the spinal cord','Strengthen or weaken connections as you learn'],
  damage:'When pyramidal cells are too easily excited, or the inhibition holding them in check fails, groups of them can fire together in a seizure.',
  fact:'A single large pyramidal cell can receive 10,000 or more connections from other neurons.',
  view:{az:35,el:14}, at:[0,0,0], zoom:0.8},
 {id:'th_stellate',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: cells and circuits',name:'Spiny Stellate Cells',short:'Stellate cells',color:'#f59f00',
  where:'Mainly in layer IV of sensory cortex',
  summary:'Spiny stellate cells are small, star-shaped excitatory neurons. They are the first cortical cells to receive many of the signals from the thalamus, and they pass them on within the same column.',
  funcs:['Receive sensory input from the thalamus','Spread the signal up to layers II and III','Help each column respond to one kind of feature, such as an edge at a certain angle'],
  damage:'If thalamic input is lost early in life, for example if one eye is covered for a long time, the connections to layer IV cells are rewired, which is why childhood lazy eye needs early treatment.',
  fact:'David Hubel and Torsten Wiesel won a Nobel Prize in 1981 for showing that cells in the visual cortex respond to edges at particular angles.',
  view:{az:35,el:12}, at:[0,0.12,0], zoom:0.65},
 {id:'th_inter',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: cells and circuits',name:'Inhibitory Interneurons',short:'Interneurons',color:'#e64980',
  where:'Scattered through all six layers',
  summary:'About 20 percent of neocortex neurons are inhibitory interneurons. They release GABA, which quiets other cells. Like brakes and timers, they keep activity balanced and help groups of cells fire in rhythm.',
  funcs:['Basket cells wrap around pyramidal cell bodies to control when they fire','Chandelier cells control the start of the axon','Martinotti cells send axons up to layer I to quiet dendrites','Create brain rhythms that help coordinate areas'],
  damage:'When inhibition is too weak, activity can spread out of control, causing seizures. Changes in interneurons are also studied in schizophrenia and autism.',
  fact:'Some interneurons can fire hundreds of times per second, helping to produce fast brain rhythms called gamma waves.',
  view:{az:35,el:14}, at:[0,0,0], zoom:0.8},
 {id:'th_column',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: cells and circuits',name:'Cortical Columns',short:'Column',color:'#94d82d',
  where:'Vertical units running through all six layers',
  summary:'The neocortex is organized into vertical columns. Cells stacked through the six layers above one spot tend to respond to the same thing, such as touch on one fingertip. The smallest units, minicolumns, hold about 80 to 120 neurons.',
  funcs:['Group cells that process the same feature','Repeat the same circuit across the whole cortex','Let neighboring columns compare and sharpen signals'],
  damage:'Changes in the size and spacing of minicolumns have been reported in some brain conditions, though their meaning is still being studied.',
  fact:'Vernon Mountcastle discovered cortical columns in the touch cortex in 1957. They are a repeated pattern: the same basic circuit is used again and again.',
  view:{az:35,el:18}, at:[0,0.05,0], zoom:0.85},
 {id:'th_circuit',kind:'think',mode:'think',tv:'neocortex',group:'Neocortex: cells and circuits',name:'The Six-Layer Circuit',short:'Signal flow',color:'#12b886',
  where:'Connections running up and down through the layers',
  summary:'Signals follow a typical route through the layers. Input from the thalamus reaches layer IV, rises to layers II and III, which talk to other areas, then descends to layer V, which sends output. Layer VI sends feedback to the thalamus.',
  funcs:['Thalamus to layer IV: sensory input arrives','Layer IV to layers II and III: the signal is processed and shared with other areas','Layers II and III to layer V: the signal is turned into output','Layer V to the brainstem and spinal cord; layer VI back to the thalamus'],
  damage:'Damage at any step disrupts the circuit. In a stroke, nerve cells in the affected area stop working within minutes because they need a constant supply of oxygen.',
  fact:'A signal can pass through all the layers of a column in a few hundredths of a second.',
  view:{az:35,el:12}, at:[0,-0.1,0], zoom:0.95},

 {id:'th_cerebellum',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum',name:'The Cerebellum',short:'Cerebellum',color:'#27bfcc',
  where:'At the back of the head, below the cerebrum and behind the brainstem',
  summary:'The cerebellum, or “little brain,” makes up only about 10 percent of the brain’s volume but holds about 80 percent of its nerve cells. It fine-tunes movement, balance and posture, and it also helps with timing, learning skills and some kinds of thinking.',
  funcs:['Coordinating smooth, accurate movement','Balance, posture and eye movements','Learning and fine-tuning motor skills','Precise timing','Supporting attention, language and planning'],
  damage:'Damage causes ataxia: clumsy, unsteady movement on the same side of the body as the damage. Signs include a wide, staggering walk, shaking when reaching for a target, slurred speech and jerky eye movements.',
  fact:'If the cerebellar cortex were unfolded, its surface would be about 80 percent as large as the whole neocortex.',
  view:{az:-72,el:24}, zoom:1},
 {id:'th_cb_vermis',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: parts',name:'Vermis',short:'Vermis',color:'#ffb347',
  where:'The narrow middle strip joining the two cerebellar hemispheres',
  summary:'The vermis, Latin for “worm,” is the middle strip of the cerebellum. It controls the muscles of the trunk and posture, keeps you upright, and helps steer the eyes.',
  funcs:['Posture and balance of the trunk','Walking and standing steadily','Eye movements','Sends output through the fastigial nucleus'],
  damage:'Damage to the vermis causes truncal ataxia: unsteady sitting and standing and a wide-based, staggering walk, while the arms may work fairly well.',
  fact:'Long-term heavy alcohol use often damages the front of the vermis, which is why it can cause a lasting unsteady walk.',
  view:{az:-90,el:35}, zoom:0.85},
 {id:'th_cb_para',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: parts',name:'Paravermis (Intermediate Zone)',short:'Paravermis',color:'#8bd450',
  where:'A strip on each side of the vermis',
  summary:'The paravermis compares the movement you intended with signals from the spinal cord about the movement actually happening, and corrects the arms and legs while they move.',
  funcs:['Correcting limb movements as they happen','Receives position signals from the spinal cord','Sends output through the interposed nuclei (emboliform and globose)'],
  damage:'Damage makes limb movements overshoot or undershoot (dysmetria) and causes a tremor that worsens near the target (intention tremor).',
  fact:'The finger-to-nose test, where you touch your nose and then a doctor’s finger, checks how well the cerebellum guides the arm, work shared by this zone and the lateral hemispheres.',
  view:{az:-75,el:40}, zoom:0.85},
 {id:'th_cb_lat',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: parts',name:'Cerebellar Hemispheres (Lateral Zone)',short:'Hemispheres',color:'#a78bfa',
  where:'The large outer parts on the left and right',
  summary:'The large lateral hemispheres work closely with the cerebral cortex. They help plan and time skilled movement sequences before they start, and take part in language, attention and working memory.',
  funcs:['Planning and timing skilled movements','Learning sequences, like playing an instrument','Supporting language, attention and planning','Sends output through the dentate nucleus to the thalamus and cortex'],
  damage:'Damage makes skilled movements slow and broken up and makes rapid alternating movements difficult (dysdiadochokinesia). It can also cause subtle problems with planning, language and mood.',
  fact:'Each side of the cerebellum works with the opposite side of the cerebrum but controls the same side of the body.',
  view:{az:-35,el:20}, zoom:0.85},
 {id:'th_cb_floc',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: parts',name:'Flocculonodular Lobe',short:'Flocculonodular lobe',color:'#2ec4b6',
  where:'On the underside, at the front, next to the brainstem',
  summary:'The flocculonodular lobe, the flocculus on each side and the nodulus in the middle, works with the inner ear’s balance organs. It keeps your eyes steady when your head moves and helps you balance.',
  funcs:['Balance, using signals from the inner ear','Keeping your eyes fixed on a target while the head moves','Adapting eye reflexes when they need recalibrating'],
  damage:'Damage causes unsteadiness, especially when standing or walking, and jerky, flickering eye movements (nystagmus).',
  fact:'This part of the cerebellum sends signals directly to the balance nuclei of the brainstem without going through the deep nuclei.',
  view:{az:-20,el:-40}, at:[0,-0.25,0.2], zoom:0.85},
 {id:'th_cb_nuclei',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: parts',name:'Deep Cerebellar Nuclei',short:'Deep nuclei',color:'#ffd23f',badge:'Inside the cerebellum, shown see-through',
  where:'Clusters of cells buried in the white matter of each side',
  summary:'Four pairs of deep nuclei, the dentate, emboliform, globose and fastigial, send out almost all of the cerebellum’s output. The cerebellar cortex shapes their activity by inhibiting them.',
  funcs:['Dentate nucleus: planning and skilled movement, through the thalamus to the cortex','Emboliform and globose (interposed) nuclei: limb movements','Fastigial nucleus: posture, balance and eye movements','Turning the cortex’s calculations into output signals'],
  damage:'Damage to the dentate nucleus or its outflow causes severe clumsiness and tremor on the same side. Deep brain stimulation near this pathway is used to treat some tremors.',
  fact:'The dentate nucleus is wrinkled like a crumpled bag. Its name means “toothed.”',
  view:{az:-55,el:30}, at:[0,0,0.1], zoom:0.8},
 {id:'th_cb_ped',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: parts',name:'Cerebellar Peduncles',short:'Peduncles',color:'#5ab0ff',
  where:'Three pairs of cables joining the cerebellum to the brainstem',
  summary:'Three pairs of cables connect the cerebellum to the brainstem. The middle and inferior peduncles bring signals in, and the superior peduncle carries the cerebellum’s output to the thalamus and midbrain.',
  funcs:['Middle peduncle (the largest): input from the cerebral cortex, relayed through the pons','Inferior peduncle: input from the spinal cord, inner ear and inferior olive','Superior peduncle: output to the thalamus and red nucleus'],
  damage:'Damage to the peduncles disconnects the cerebellum, causing ataxia similar to damage to the cerebellum itself.',
  fact:'About 40 times more fibers enter the cerebellum than leave it. It gathers a huge amount of information to produce a precise, refined output.',
  view:{az:20,el:15}, at:[0,0,0.5], zoom:0.85},
 {id:'th_cb_folium',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: microcircuit',name:'A Folium: the Cerebellar Cortex',short:'Folium',color:'#f4a6c6',
  where:'One leaf-like fold of cerebellar cortex, shown enlarged',
  summary:'The cerebellar surface is folded into thin leaves called folia. Every folium has the same three layers: the outer molecular layer, a single row of Purkinje cells, and the granular layer packed with tiny granule cells. White matter runs in the middle.',
  funcs:['Molecular layer: where parallel fibers meet Purkinje cell dendrites','Purkinje cell layer: the only output of the cortex','Granular layer: receives input from mossy fibers','The same circuit repeats across the whole cerebellum'],
  damage:'Some inherited conditions, called spinocerebellar ataxias, slowly destroy Purkinje cells and thin the cerebellar cortex, causing progressive clumsiness.',
  fact:'The cerebellar cortex is only about 1 mm thick, but it is so tightly folded that, in a cut down the middle, the white matter inside looks like a branching tree. This is called the arbor vitae, “tree of life.”',
  view:{az:-55,el:20}, zoom:0.6},
 {id:'th_cb_purkinje',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: microcircuit',name:'Purkinje Cells',short:'Purkinje cells',color:'#e956a0',
  where:'In a single row between the molecular and granular layers',
  summary:'Purkinje cells are large neurons with a flat, fan-like dendritic tree. Each receives about 200,000 connections from parallel fibers and one powerful climbing fiber. They are the only cells that send signals out of the cerebellar cortex, and they inhibit the deep nuclei.',
  funcs:['Combine signals from huge numbers of parallel fibers','Fire steadily, quieting the deep nuclei with the chemical GABA','Adjust their connections when climbing fibers signal an error','About 15 million of them in the human cerebellum'],
  damage:'Loss of Purkinje cells, from inherited ataxias, alcohol or some autoimmune diseases, causes worsening coordination.',
  fact:'They are named after Jan Evangelista Purkyně, who described them in 1837.',
  view:{az:-55,el:15}, zoom:0.5},
 {id:'th_cb_granule',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: microcircuit',name:'Granule Cells and Parallel Fibers',short:'Granule cells',color:'#69db7c',
  where:'Packed in the granular layer, with axons rising to the molecular layer',
  summary:'Granule cells are the smallest and most numerous neurons in the brain. Each receives a few mossy fiber inputs. Its axon rises to the molecular layer and splits in a T into a parallel fiber that runs along the folium, passing through hundreds of Purkinje cell fans.',
  funcs:['Spread and recode incoming mossy fiber signals','Parallel fibers excite many Purkinje cells in a row','Provide the huge number of inputs that make fine adjustments possible'],
  damage:'Some viral infections and rare genetic conditions damage granule cells and cause ataxia.',
  fact:'There are more granule cells than all other neurons in the brain combined, about 50 billion or more.',
  view:{az:-55,el:15}, zoom:0.5},
 {id:'th_cb_mossy',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: microcircuit',name:'Mossy Fibers',short:'Mossy fibers',color:'#4cc9f0',
  where:'Incoming fibers that end in the granular layer',
  summary:'Mossy fibers bring most of the information into the cerebellum: plans from the cerebral cortex via the pons, body position from the spinal cord, and balance signals from the inner ear. They end in knob-like rosettes on granule cells.',
  funcs:['Carry information about plans, position and balance','Each branches to reach hundreds of granule cells','Also send branches to the deep nuclei'],
  damage:'Damage to the spinal pathways that carry mossy fibers, as in Friedreich’s ataxia, deprives the cerebellum of position information and causes ataxia.',
  fact:'They are called mossy because early microscopists thought their tufted endings looked like moss.',
  view:{az:-55,el:15}, zoom:0.5},
 {id:'th_cb_climbing',kind:'think',mode:'think',tv:'cerebellum',group:'Cerebellum: microcircuit',name:'Climbing Fibers',short:'Climbing fibers',color:'#ff7a45',
  where:'Fibers from the inferior olive that climb along Purkinje cell dendrites',
  summary:'Climbing fibers come from the inferior olive in the medulla, on the opposite side. Each Purkinje cell receives exactly one, which wraps around its dendrites like a vine and makes hundreds of connections. They signal when a movement goes wrong.',
  funcs:['Send “error” signals when a movement misses its target','Trigger a strong burst in the Purkinje cell (a complex spike)','Teach the cerebellum by weakening the parallel fiber connections that caused the error'],
  damage:'Damage to the inferior olive or its fibers impairs motor learning and can cause a rhythmic tremor of the palate.',
  fact:'This error-driven learning, proposed by David Marr, James Albus and Masao Ito, helps explain how practice makes movements smooth and automatic.',
  view:{az:-55,el:15}, zoom:0.5},
 {id:'hw_neuron',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron',name:'The Neuron',short:'Neuron',color:'#4cc9f0',
  where:'About 86 billion of them, in the brain, spinal cord and nerves',
  summary:'A neuron is a nerve cell built to receive, combine and send signals. Dendrites gather input, the cell body keeps the cell alive and adds the signals up, and a single axon carries the result, as an electrical pulse, to other cells. This model shows one typical neuron, greatly enlarged.',
  funcs:['Receiving signals from thousands of other neurons','Deciding, by adding signals up, whether to fire','Sending electrical pulses along the axon, sometimes a meter or more','Passing the message on with chemical messengers at synapses','Changing its connections as you learn'],
  damage:'Most neurons in the brain are not replaced when they die, so damage from a stroke, injury or a disease such as Alzheimer’s is usually permanent. The brain can partly compensate by re-routing signals and strengthening other connections.',
  fact:'The brain has about 86 billion neurons, and about as many glial cells that support them. Each neuron connects to thousands of others, making around 100 trillion connections or more.',
  view:{az:90,el:12}, zoom:1},
 {id:'hw_soma',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Cell Body (Soma)',short:'Cell body',color:'#ff8fa3',
  where:'The rounded center of the neuron, 5 to 100 micrometers across',
  summary:'The cell body holds the nucleus and the machinery that keeps the neuron alive: it makes proteins, produces energy and recycles worn-out parts. Signals from the dendrites meet here and are added together.',
  funcs:['Making the proteins and chemical messengers the cell needs','Producing energy in mitochondria','Adding up the signals arriving from the dendrites','Maintaining the long axon, which cannot make proteins itself'],
  damage:'If the cell body dies, the whole neuron, including its axon, dies with it. Many diseases of the nervous system begin with damage inside cell bodies, such as the protein clumps of Parkinson’s and Alzheimer’s disease.',
  fact:'A neuron’s cell body may be only a tenth of a millimeter across, yet it has to supply an axon that can be ten thousand times longer.',
  view:{az:75,el:15}, at:[1.1,0,0], zoom:0.5},
 {id:'hw_nucleus',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Nucleus',short:'Nucleus',color:'#9b8cff',
  where:'Inside the cell body',
  summary:'The nucleus holds the cell’s DNA, the instructions for building every protein the neuron uses. Unlike most cells, mature neurons almost never divide, so one nucleus must serve the cell for a lifetime.',
  funcs:['Storing the DNA instructions','Switching genes on and off as the neuron is used, which helps form lasting memories','Making the RNA copies that are sent out to build proteins'],
  damage:'Damage to DNA builds up slowly over a lifetime and is one factor in the aging of the brain. Some inherited diseases of the nervous system come from a single misspelled gene.',
  fact:'Making a long-term memory needs the nucleus: when protein-making is blocked, animals can learn for a few hours but cannot keep the memory.',
  view:{az:75,el:15}, at:[1.1,0,0], zoom:0.4},
 {id:'hw_dendrite',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Dendrites',short:'Dendrites',color:'#7bd88f',
  where:'Branching fibers reaching out from the cell body',
  summary:'Dendrites are the neuron’s receiving branches. They carry thousands of small signals from other neurons toward the cell body, and their shape decides how those signals combine. The word means “tree-like.”',
  funcs:['Collecting signals from other neurons','Carrying signals toward the cell body','Weighing signals by where they arrive and when','Growing and reshaping as you learn'],
  damage:'Dendrites shrink and lose branches under long-term stress and in dementia. Loss of dendrites reduces the inputs a neuron can receive long before the cell dies.',
  fact:'A single pyramidal neuron in the cortex may have a total dendrite length of several millimeters and carry around 10,000 connections.',
  view:{az:100,el:18}, at:[1.3,0.1,0], zoom:0.62},
 {id:'hw_spine',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Dendritic Spines',short:'Spines',color:'#ffd166',
  where:'Tiny knobs along the dendrites, about 1 micrometer long',
  summary:'Spines are tiny thorn-like knobs on the dendrites. Almost every excitatory connection in the cortex lands on a spine. Each spine is a little compartment of its own, so one connection can be strengthened without changing its neighbors.',
  funcs:['Receiving most excitatory signals','Keeping each connection chemically separate','Growing larger when a connection is strengthened','Appearing and disappearing as the brain learns'],
  damage:'Spine loss is one of the earliest changes in Alzheimer’s disease and tracks memory loss closely. Several forms of intellectual disability involve spines of the wrong shape or number.',
  fact:'Spines can grow or shrink within minutes. Imaging studies have watched new spines appear while an animal learns a new skill.',
  view:{az:100,el:18}, at:[1.75,0.35,0], zoom:0.35},
 {id:'hw_hillock',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Axon Hillock and Initial Segment',short:'Axon hillock',color:'#ff9f1c',
  where:'The cone where the axon leaves the cell body',
  summary:'The axon hillock and the initial segment beyond it are the neuron’s trigger zone. They are packed with sodium channels, so this is where the added-up signals first cross the threshold and the pulse begins.',
  funcs:['Deciding whether the neuron fires','Starting the action potential','Setting the firing threshold, which the cell can adjust'],
  damage:'Some seizure medicines act on the sodium channels concentrated here, calming neurons that fire too readily.',
  fact:'The initial segment can shift its position along the axon by several micrometers over days, tuning how easily the neuron fires.',
  view:{az:90,el:15}, at:[0.72,0,0], zoom:0.4},
 {id:'hw_axon',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Axon',short:'Axon',color:'#f4a261',
  where:'The single long fiber leaving the cell body',
  summary:'The axon is the neuron’s output cable. It carries the action potential, a brief electrical pulse, away from the cell body without fading, and branches at its end to reach other cells. Some axons in the brain are shorter than a millimeter; others reach from the brain all the way down the spinal cord.',
  funcs:['Carrying action potentials at a steady strength','Transporting proteins and vesicles along internal tracks (axonal transport)','Branching to reach many target cells'],
  damage:'A cut axon in a nerve of the arm or leg can regrow about a millimeter a day. Axons inside the brain and spinal cord usually do not regrow, which is why spinal cord injuries are so serious.',
  fact:'Some of the longest axons run from the lower spinal cord to the toes, about a meter long, yet only about 10 micrometers wide.',
  view:{az:90,el:12}, at:[-0.6,0,0], zoom:0.75},
 {id:'hw_myelin',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Myelin Sheath',short:'Myelin',color:'#f3ecd8',
  where:'Fatty wrapping around the axon, in segments',
  summary:'Myelin is a fatty insulation wrapped around the axon in segments, like beads on a string. It is made by oligodendrocytes in the brain and spinal cord and by Schwann cells in the nerves of the body. It lets signals travel up to 100 times faster.',
  funcs:['Speeding up signals from about 1 m/s to as much as 120 m/s','Saving energy, because only the gaps need to be recharged','Feeding and protecting the axon'],
  damage:'In multiple sclerosis the immune system attacks myelin in the brain and spinal cord, slowing or blocking signals. Symptoms depend on where the damage is: blurred vision, numbness, weakness or unsteadiness.',
  fact:'Myelin is white, which is what gives white matter its color. It is about 70 percent fat.',
  view:{az:90,el:15}, at:[-0.3,0,0], zoom:0.5},
 {id:'hw_node',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Nodes of Ranvier',short:'Nodes',color:'#ef476f',
  where:'The bare gaps between myelin segments, about every millimeter',
  summary:'The nodes are tiny bare gaps in the myelin, roughly a micrometer wide. Sodium channels crowd into them, so the action potential is renewed at each node and appears to jump from one to the next. This is called saltatory conduction, from the Latin for “leaping.”',
  funcs:['Regenerating the signal at each gap','Letting the pulse leap from node to node','Keeping the signal strong over long distances'],
  damage:'When myelin is lost, the sodium channels at the nodes are no longer enough to carry the signal across the bare stretch, and the pulse can fail.',
  fact:'The nodes were described by French doctor Louis-Antoine Ranvier in 1878.',
  view:{az:90,el:15}, at:[-0.55,0,0], zoom:0.38},
 {id:'hw_glia',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Oligodendrocyte (Glial Cell)',short:'Oligodendrocyte',color:'#c77dff',
  where:'A support cell beside the axon',
  summary:'Neurons do not work alone. Glial cells support them, and this one, an oligodendrocyte, wraps its arms around nearby axons to make myelin. Other glia, astrocytes and microglia, feed neurons, clean up waste and defend against infection.',
  funcs:['Making myelin for up to 50 axon segments at once','Supplying the axon with energy','Astrocytes (not shown) control blood flow and recycle chemical messengers','Microglia (not shown) are the brain’s immune cells'],
  damage:'Oligodendrocytes are the main target in multiple sclerosis. They are also very sensitive to a lack of oxygen, which is one reason white matter can be injured around premature birth.',
  fact:'Glial cells are about as numerous as neurons: roughly 85 billion in the human brain.',
  view:{az:90,el:20}, at:[-0.45,0.3,0], zoom:0.45},
 {id:'hw_terminal',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: parts',name:'Axon Terminals',short:'Terminals',color:'#2ec4b6',
  where:'The branched endings of the axon',
  summary:'At its end the axon splits into branches, each ending in a small swelling called a bouton. Boutons sit on the dendrites, spines or cell bodies of other neurons and release chemical messengers across a tiny gap.',
  funcs:['Delivering the signal to many target cells','Storing chemical messengers in vesicles','Releasing them when the action potential arrives'],
  damage:'Toxins such as botulinum toxin block release at the terminals, which paralyzes muscles. In small doses it is used medically to relax overactive muscles.',
  fact:'A single axon may end in thousands of boutons, so one neuron can speak to thousands of others.',
  view:{az:90,el:12}, at:[-2.25,-0.05,0], zoom:0.45},
 {id:'hw_synapse',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: synapse (enlarged)',name:'The Synapse',short:'Synapse',color:'#e879f9',
  where:'The junction between one neuron and the next, enlarged about 10,000 times',
  summary:'A synapse is where one neuron passes its message to the next. The electrical pulse cannot cross the gap, so the sending terminal releases chemical messengers (neurotransmitters). They float across a gap only 20 to 40 nanometers wide and bind to receptors on the receiving cell.',
  funcs:['Turning an electrical signal into a chemical one and back','Exciting or quieting the next cell, depending on the messenger','Adjusting its strength, which is how memories are stored'],
  damage:'Many medicines act at synapses: antidepressants slow the removal of serotonin, and anesthetics strengthen the quieting effect of GABA. Myasthenia gravis attacks receptors at the synapse between nerve and muscle, causing weakness.',
  fact:'The whole process, from the pulse arriving to the next cell responding, takes about half a millisecond.',
  view:{az:90,el:10}, at:[-1.55,1.15,0], zoom:0.55},
 {id:'hw_vesicles',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: synapse (enlarged)',name:'Vesicles and Neurotransmitters',short:'Vesicles',color:'#ffd166',
  where:'Inside the sending terminal',
  summary:'Vesicles are tiny bubbles, about 40 nanometers across, each holding several thousand molecules of a chemical messenger. When the action potential arrives, calcium flows into the terminal and makes vesicles fuse with the membrane and empty into the gap.',
  funcs:['Storing neurotransmitter ready for release','Releasing it in precise packets when calcium enters','Being recycled and refilled within seconds'],
  damage:'Tetanus toxin cuts the proteins that let vesicles fuse, so inhibitory signals cannot be released and muscles lock in spasm.',
  fact:'Common messengers include glutamate (excites), GABA (quiets), dopamine, serotonin, acetylcholine and noradrenaline. More than a hundred are known.',
  view:{az:90,el:10}, at:[-1.75,1.2,0], zoom:0.42},
 {id:'hw_receptors',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: synapse (enlarged)',name:'Receptors',short:'Receptors',color:'#06d6a0',
  where:'On the receiving cell’s membrane, facing the gap',
  summary:'Receptors are proteins in the receiving membrane that catch the messenger. Some open a channel and let charged particles in at once; others start slower chemical changes inside the cell. The messenger is then broken down or pumped back for reuse.',
  funcs:['Detecting the messenger','Opening channels that excite or quiet the cell','Triggering slower changes that can last hours or days','Increasing or decreasing in number as a synapse strengthens or weakens'],
  damage:'Some autoimmune diseases attack receptors. Anti-NMDA receptor encephalitis, for example, causes confusion, seizures and psychiatric symptoms until the antibodies are removed.',
  fact:'Adding more AMPA receptors to a spine is one of the main ways a synapse becomes stronger during learning.',
  view:{az:90,el:10}, at:[-1.35,1.08,0], zoom:0.42},
 {id:'hw_potential',kind:'hw',mode:'hw',hv:'neuron',group:'Neuron: in action',name:'The Action Potential',short:'Action potential',color:'#ff6b6b',
  where:'Starts at the axon hillock and travels down the axon',
  summary:'The action potential is the neuron’s signal: a brief electrical pulse about a millisecond long. At rest the inside of the cell is about −70 millivolts. If inputs push it to about −55 mV, sodium channels snap open, the inside swings positive, and potassium flowing out resets it. The pulse is all-or-none: it either happens fully or not at all.',
  funcs:['Carrying information along the axon without fading','Coding strength as how often pulses fire, not how big they are','Travelling at 1 to 120 meters per second depending on myelin'],
  damage:'Local anesthetics such as lidocaine block the sodium channels, so pain signals cannot start. Some poisons, such as tetrodotoxin from pufferfish, block them so strongly that the breathing muscles stop, which can be deadly.',
  fact:'Alan Hodgkin and Andrew Huxley worked out how the action potential works using the giant axon of a squid. They won a Nobel Prize in 1963.',
  view:{az:90,el:12}, at:[-0.4,0,0], zoom:0.85},

 {id:'hw_network',kind:'hw',mode:'hw',hv:'dendrites',group:'Dendrites at work',name:'Dendrites at Work: a Small Network',short:'Network',color:'#7bd88f',
  where:'A few neurons wired together, greatly enlarged',
  summary:'No neuron works alone. Here a handful of neurons are wired into a small network. Axons from several cells end on the dendrites of the central neuron, which adds their signals together and passes its decision down its own axon to the next cell. Every thought and movement runs on networks like this, repeated billions of times.',
  funcs:['Letting many neurons influence one','Passing signals from cell to cell in chains and loops','Combining excitation and inhibition into a decision','Rewiring itself as the brain learns'],
  damage:'When a disease removes neurons from a network, the others can often fill in for a while. Symptoms appear once too many are lost: in Parkinson’s disease, movement problems begin after about half the dopamine neurons are gone.',
  fact:'The connections in the brain outnumber the stars in the Milky Way by a factor of several hundred.',
  view:{az:90,el:15}, zoom:1},
 {id:'hw_tree',kind:'hw',mode:'hw',hv:'dendrites',group:'Dendrites at work: parts',name:'The Dendritic Tree',short:'Dendritic tree',color:'#80ed99',
  where:'All the dendrites of one neuron',
  summary:'A neuron’s dendrites together form its dendritic tree, or arbor. Its shape sets which other cells can reach it and how their signals combine. A pyramidal cell has one tall apical dendrite and a skirt of basal dendrites; a Purkinje cell has a huge flat fan. Form fits function.',
  funcs:['Gathering input from many cells at once','Spreading connections over different branches so they can be weighed separately','Giving each type of neuron its characteristic shape'],
  damage:'In Down syndrome and some other conditions, dendritic trees are smaller and simpler, which limits the inputs each neuron can receive.',
  fact:'Santiago Ramón y Cajal drew dendritic trees by hand in the 1880s and 1890s, and his drawings are still used in textbooks today.',
  view:{az:90,el:15}, at:[0,0.15,0], zoom:0.6},
 {id:'hw_inputs',kind:'hw',mode:'hw',hv:'dendrites',group:'Dendrites at work: parts',name:'Excitatory and Inhibitory Inputs',short:'Inputs',color:'#ffd166',
  where:'The boutons from other neurons landing on the dendrites',
  summary:'Each input nudges the receiving neuron one way or the other. Excitatory synapses (green here), mostly using glutamate, push it toward firing. Inhibitory synapses (red), using GABA, pull it away. About four in five synapses in the cortex are excitatory, but inhibition is powerful and precisely placed.',
  funcs:['Excitation: pushing the cell toward threshold','Inhibition: holding it back, sharpening timing and preventing runaway activity','Placing inhibition near the cell body gives it a strong veto'],
  damage:'Too little inhibition causes seizures; many anti-seizure medicines boost GABA. Too much inhibition slows thinking and causes drowsiness, as alcohol and sedatives do.',
  fact:'A single inhibitory synapse near the cell body can cancel the effect of many excitatory synapses far out on the dendrites.',
  view:{az:90,el:15}, at:[0,0.15,0], zoom:0.55},
 {id:'hw_sum',kind:'hw',mode:'hw',hv:'dendrites',group:'Dendrites at work: parts',name:'Summation: Adding It All Up',short:'Summation',color:'#ff9f1c',
  where:'Across the dendrites and at the cell body',
  summary:'A neuron fires only if enough excitation arrives close together in time and space. Signals arriving in quick succession at the same spot add up (temporal summation), and signals arriving at different places on the dendrites add up as they flow toward the cell body (spatial summation). The sum is read at the axon hillock.',
  funcs:['Combining hundreds of small signals into one decision','Weighing timing: signals arriving together count for more','Weighing position: inputs near the cell body count for more','Dendrites can also produce their own local spikes, adding a layer of computation'],
  damage:'Drugs that change ion channels in dendrites change how signals add up. This is one way some epilepsy and migraine medicines work.',
  fact:'A single excitatory input moves the cell body by less than a millivolt. Reaching threshold typically needs dozens of inputs within a few milliseconds.',
  view:{az:90,el:15}, at:[0,0,0], zoom:0.7},
 {id:'hw_ltp',kind:'hw',mode:'hw',hv:'dendrites',group:'Dendrites at work: learning',name:'Strengthening Synapses (Plasticity)',short:'Plasticity',color:'#ff6f91',
  where:'At individual spines, shown enlarged',
  summary:'Connections are not fixed. When a sending cell repeatedly helps fire the receiving cell, the synapse between them grows stronger: the spine enlarges, more receptors are added, and the terminal releases more messenger. This is long-term potentiation, and it is the best-understood basis of memory. Connections that go unused weaken.',
  funcs:['Making frequently used connections stronger and faster','Weakening unused connections (long-term depression)','Storing memories as patterns of strong and weak synapses','Continuing throughout life'],
  damage:'Plasticity is reduced by chronic stress, poor sleep and aging. Many memory problems involve failing plasticity rather than loss of neurons.',
  fact:'Donald Hebb proposed in 1949 that cells that fire together wire together. It was first demonstrated in the hippocampus of rabbits by Bliss and Lømo in 1973.',
  view:{az:90,el:12}, at:[2.0,0.95,0], zoom:0.45},
 {id:'hw_grow',kind:'hw',mode:'hw',hv:'dendrites',group:'Dendrites at work: learning',name:'How Dendrites Form and Are Pruned',short:'Growth and pruning',color:'#4cc9f0',
  where:'Three neurons at different ages, shown side by side',
  summary:'Dendrites grow in response to activity. A newborn’s neurons have few branches and few synapses. By age two or three, branching and synapse formation peak, with around 15,000 synapses per cortical neuron. Then unused connections are pruned through childhood and the teenage years, leaving fewer but stronger, well-chosen ones.',
  funcs:['Growing new branches toward active inputs','Forming synapses at an astonishing rate in early childhood','Pruning unused synapses so networks become efficient','Finishing in the prefrontal cortex in the mid-twenties'],
  damage:'Too little pruning has been linked to some forms of autism, and too much to schizophrenia, though both are still being studied. Severe neglect in infancy reduces dendritic growth, which is why early care matters so much.',
  fact:'A toddler’s brain forms new synapses at a rate of hundreds of thousands per second.',
  view:{az:90,el:12}, at:[2.05,-0.75,0], zoom:0.55},

 {id:'hw_matter',kind:'hw',mode:'hw',hv:'matter',group:'Grey and white matter',name:'Grey and White Matter',short:'Grey & white',color:'#b06f6a',
  where:'Seen on a slice through the brain',
  summary:'Cut the brain open and you see two kinds of tissue. Grey matter, a few millimeters thick on the surface and in clusters deep inside, holds the cell bodies, dendrites and synapses: it is where computing happens. White matter beneath it is made of myelinated axons: the wiring that carries the results from place to place. The slice here is a coronal section, cut from ear to ear.',
  funcs:['Grey matter: processing and storing information','White matter: fast communication between regions','Together: the thinking and the wiring that joins it up'],
  damage:'Strokes in grey matter remove a function, such as speech or the use of a hand. Strokes in white matter cut the connections between healthy areas, with similar results. Small white-matter strokes build up over years and are a common cause of slowed thinking in old age.',
  fact:'Grey matter is actually pinkish-grey in life; it only turns grey after death or preservation. White matter is white because of myelin’s fat.',
  view:{az:90,el:10}, zoom:1},
 {id:'hw_grey',kind:'hw',mode:'hw',hv:'matter',group:'Grey and white matter: parts',name:'Grey Matter',short:'Grey matter',color:'#b06f6a',
  where:'The outer ribbon of the cortex and the deep nuclei',
  summary:'Grey matter contains the neuron cell bodies, their dendrites, the start of their axons, enormous numbers of synapses and supporting glia, all richly supplied with blood. Nearly all of the brain’s computing happens here. The cortex ribbon is 2 to 4 mm thick; more grey matter sits in clusters deep inside.',
  funcs:['Processing sensory information and planning movement','Thinking, language, memory and emotion','Using most of the brain’s energy: grey matter is metabolically expensive','Deep grey nuclei relay signals and select actions'],
  damage:'Loss of grey matter is seen in dementia, where the cortex thins and the grooves widen. Lack of oxygen, as in cardiac arrest, damages grey matter first because of its high energy use.',
  fact:'The grey matter of the cortex contains about 16 billion neurons, and the cerebellum’s grey matter about 69 billion, mostly tiny granule cells.',
  view:{az:90,el:10}, at:[0,0.1,0], zoom:0.8},
 {id:'hw_white',kind:'hw',mode:'hw',hv:'matter',group:'Grey and white matter: parts',name:'White Matter',short:'White matter',color:'#f3ecd8',
  where:'Beneath the cortex and between the deep nuclei',
  summary:'White matter is made of millions of myelinated axons bundled into tracts, with the oligodendrocytes that wrap them. It has almost no neuron cell bodies: it is mostly wiring. Three kinds of tracts run through it: association fibers within a hemisphere, commissural fibers between the hemispheres and projection fibers to and from the body.',
  funcs:['Carrying signals quickly between distant regions','Linking the two hemispheres through the corpus callosum','Connecting the cortex with the thalamus, brainstem and spinal cord','Timing signals so distant areas can work together'],
  damage:'Multiple sclerosis, small-vessel disease and traumatic brain injury all damage white matter. The result is slowed processing, poor coordination between regions and, when severe, dementia.',
  fact:'White matter keeps maturing into the forties. Its volume peaks later than grey matter, and this is one reason judgment often improves with age.',
  view:{az:90,el:10}, at:[0,0.15,0], zoom:0.8},
 {id:'hw_deep',kind:'hw',mode:'hw',hv:'matter',group:'Grey and white matter: parts',name:'Deep Grey Nuclei',short:'Deep nuclei',color:'#9b8cff',
  where:'Clusters of grey matter inside the white matter',
  summary:'Not all grey matter is on the surface. Deep inside sit clusters of cell bodies called nuclei: the thalamus, the main relay to the cortex, and the basal ganglia (caudate, putamen and globus pallidus), which help select movements and habits. The white matter squeezed between them is the internal capsule.',
  funcs:['Thalamus: relaying nearly all sensory information to the cortex','Basal ganglia: selecting and smoothing movements, forming habits','Working in loops with the cortex'],
  damage:'Loss of dopamine input to the basal ganglia causes Parkinson’s disease. Small strokes in the thalamus can cause numbness or severe pain on one side of the body.',
  fact:'The caudate and putamen are striped by bundles of white matter passing through them, which is why together they are called the striatum.',
  view:{az:90,el:10}, at:[0,0.15,0], zoom:0.6},
 {id:'hw_block',kind:'hw',mode:'hw',hv:'matter',group:'Grey and white matter: up close',name:'Up Close: What They Are Made Of',short:'Up close',color:'#ffd166',
  where:'A tiny block at the border of grey and white matter, enlarged',
  summary:'Under the microscope the difference is clear. In grey matter, cell bodies, dendrites and thin unmyelinated axons are packed together with countless synapses and many small blood vessels. In white matter, myelinated axons run in parallel bundles, like cables in a conduit, with glial cells between them.',
  funcs:['Grey matter: tens of thousands of neurons and about a billion synapses per cubic millimeter of cortex','White matter: hundreds of thousands of axons per square millimeter in a tract','Both: supported by glia and fed by a dense web of capillaries'],
  damage:'Concussion stretches and tears axons at the junction of grey and white matter, because the two tissues have different densities and move differently when the head is jolted.',
  fact:'A cubic millimeter of cortex, the size of a grain of sand, contains about 4 kilometers of axons and about a billion synapses.',
  view:{az:90,el:12}, at:[1.62,0.42,0], zoom:0.5},
 {id:'hw_speed',kind:'hw',mode:'hw',hv:'matter',group:'Grey and white matter: up close',name:'Conduction Speed',short:'Speed',color:'#ff6b6b',
  where:'Two axons compared, one bare and one myelinated',
  summary:'Myelin is the brain’s main trick for speed. In a bare axon the pulse must be rebuilt along every bit of membrane and crawls along at about 1 meter per second. In a myelinated axon it leaps from node to node at up to 120 meters per second. The animation is slowed down enormously, but the contrast is real.',
  funcs:['Bare axons: slow, used for signals where speed matters little, such as dull pain','Myelinated axons: fast, used for touch, movement and thought','Myelin thickness is tuned so that signals arrive at the right time'],
  damage:'When myelin is damaged, signals slow and fall out of step. In multiple sclerosis, doctors measure this directly by timing the signal from the eye to the visual cortex.',
  fact:'Without myelin, a signal from your brain to your foot would take about a second instead of a few hundredths of a second.',
  view:{az:90,el:10}, at:[1.62,-0.72,0], zoom:0.5},
 {id:'hw_mind',kind:'hw',mode:'hw',hv:'matter',group:'Grey and white matter: the mind',name:'Grey, White and Intelligence',short:'Intelligence',color:'#2ec4b6',
  where:'Across the whole brain',
  summary:'Thinking well needs both tissues. Grey matter provides the computing power, and people with a thicker or larger cortex in frontal and parietal areas tend to score somewhat higher on reasoning tests. White matter provides the speed and coordination: better organized tracts go with faster processing and better memory. Neither works without the other, and the relationships are modest. Intelligence is not a single number stored in one place.',
  funcs:['Grey matter volume in frontal and parietal areas relates to reasoning','White matter organization relates to processing speed and working memory','Efficient brains often use less energy for the same task, not more','Learning changes both: practice grows grey matter in the areas used and strengthens the tracts that connect them'],
  damage:'Normal aging thins the cortex a little and, more importantly, wears white matter, which slows processing. Keeping active, physically and mentally, protects both.',
  fact:'Learning to juggle for three months measurably increased grey matter in visual motion areas and changed the white matter beneath them. When practice stopped, the changes partly faded.',
  view:{az:90,el:10}, at:[0.5,0,0], zoom:1},

 {id:'hw_connectome',kind:'hw',mode:'hw',hv:'network',group:'Communication across the brain',name:'Communication Across the Brain',short:'Brain-wide network',color:'#4cc9f0',
  where:'The whole brain, with its main hubs and long-range links',
  summary:'Grey matter computes and white matter connects, and together they make the brain one network. Long tracts link distant regions, and a few highly connected hubs tie the network together, so that any area can reach any other in just a few steps. Signals cross the whole brain in a few hundredths of a second.',
  funcs:['Linking vision, hearing, touch, memory and planning into one experience','Letting the two hemispheres work as one through the corpus callosum','Routing most sensory traffic through the thalamus','Coordinating distant regions with shared rhythms'],
  damage:'Damage to a hub, or to the tracts feeding it, has effects far beyond its own location. Strokes that disconnect regions can cause problems like neglect or aphasia even when the regions themselves are intact.',
  fact:'The brain’s wiring has a “small-world” layout: mostly local connections plus a few long shortcuts, so any two regions are only a few steps apart, like a well-designed road network.',
  view:{az:40,el:22}, zoom:1},
 {id:'hw_hubs',kind:'hw',mode:'hw',hv:'network',group:'Communication across the brain: parts',name:'Hubs',short:'Hubs',color:'#ffd166',
  where:'Highly connected regions in the frontal, parietal and midline cortex, plus the thalamus',
  summary:'A few regions are connected far more richly than the rest. These hubs include the posterior cingulate and precuneus on the inner surface, the medial prefrontal cortex, the inferior parietal lobules, parts of the lateral prefrontal and temporal cortex, and the thalamus deep inside. Hubs are also strongly connected to each other, forming a “rich club” at the heart of the network.',
  funcs:['Gathering and redistributing information from many regions','Supporting attention, memory recall and self-reflection','Keeping the whole network in step'],
  damage:'Hubs are vulnerable because they are so busy. Alzheimer’s disease strikes the posterior cingulate and precuneus early, and these are among the hubs that use the most energy.',
  fact:'The posterior cingulate and precuneus are among the most active regions when you rest and let your mind wander, as part of the default mode network.',
  view:{az:40,el:22}, zoom:0.9},
 {id:'hw_arcs',kind:'hw',mode:'hw',hv:'network',group:'Communication across the brain: parts',name:'Long-Range Connections',short:'Long-range links',color:'#4cc9f0',
  where:'White-matter tracts linking distant regions and the two hemispheres',
  summary:'The long links shown here are white-matter tracts: association fibers between regions on the same side, commissural fibers crossing between the hemispheres through the corpus callosum, and projection fibers to and from the thalamus. They are the shortcuts that make brain-wide communication fast.',
  funcs:['Carrying signals between regions many centimeters apart in a few milliseconds','Joining the left and right halves of what you see, feel and do','Relaying sensory input through the thalamus to the cortex'],
  damage:'Cutting the corpus callosum, once done for severe epilepsy, leaves two hemispheres that can no longer share what they know. Diffuse axonal injury after a severe head injury damages long tracts throughout the brain.',
  fact:'Doctors can map these tracts in a living person with diffusion MRI, which tracks how water moves along the fibers.',
  view:{az:60,el:30}, zoom:0.9},
 {id:'hw_dmn',kind:'hw',mode:'hw',hv:'network',net:'dmn',group:'Communication across the brain: networks',name:'Default Mode Network',short:'Default mode network',color:'#ffd166',
  where:'Midline hubs, the angular gyrus, lateral temporal cortex and hippocampus',
  summary:'The default mode network is most active when you rest, daydream, remember the past, imagine the future or think about other people. It links the medial prefrontal cortex, the posterior cingulate and precuneus, the angular gyrus, the lateral temporal lobe and the hippocampus. It quiets down when you focus on a demanding task.',
  funcs:['Remembering and imagining','Thinking about yourself and about what others are thinking','Letting the mind wander and plan','Consolidating memories'],
  damage:'Alzheimer’s disease strikes this network early, which is why forgetting recent events is often the first sign. Its activity is also changed in depression, where self-focused rumination can run on this network.',
  fact:'It was discovered almost by accident. In the 1990s, brain scans kept showing the same regions switching off whenever people started a task, and Marcus Raichle named the pattern the default mode in 2001.',
  view:{az:-110,el:28}, zoom:0.9},
 {id:'hw_fpn',kind:'hw',mode:'hw',hv:'network',net:'fpn',group:'Communication across the brain: networks',name:'Frontoparietal (Attention) Network',short:'Attention network',color:'#4cc9f0',
  where:'The dorsolateral prefrontal cortex, the intraparietal sulcus and the frontal eye fields',
  summary:'This network takes charge when you concentrate. The dorsolateral prefrontal cortex holds goals and rules in mind, the intraparietal sulcus directs attention in space, and the frontal eye fields steer the eyes. It works as a flexible control system that other networks follow.',
  funcs:['Working memory and problem solving','Directing attention to what matters and ignoring the rest','Switching between tasks','Steering the eyes'],
  damage:'Damage to this network, or weak connections within it, causes trouble with attention, planning and working memory. It is implicated in attention deficit disorder and in the thinking problems that follow some strokes and head injuries.',
  fact:'This network and the default mode network tend to take turns: when one is active, the other is quiet. Good switching between them goes with better focus.',
  view:{az:40,el:30}, zoom:0.9},
 {id:'hw_sal',kind:'hw',mode:'hw',hv:'network',net:'sal',group:'Communication across the brain: networks',name:'Salience Network',short:'Salience network',color:'#ff6b6b',
  where:'The anterior insula and the anterior cingulate cortex',
  summary:'The salience network notices what matters right now: a sudden sound, a pain, a face, a feeling from inside the body. Centered on the anterior insula and anterior cingulate, it then switches the brain between resting mode and focused mode so the right network can respond.',
  funcs:['Detecting important or surprising events','Switching between the default mode and attention networks','Linking body feelings with emotion','Noticing mistakes and conflicts'],
  damage:'Changes in this network are found in anxiety, where ordinary events feel alarming, and in frontotemporal dementia, where its neurons are lost early and social judgment fails.',
  fact:'In 2008, Vinod Menon and colleagues showed that the anterior insula fires a fraction of a second before the brain switches networks, acting as the switchboard.',
  view:{az:20,el:10}, zoom:0.9},
 {id:'hw_smn',kind:'hw',mode:'hw',hv:'network',net:'smn',group:'Communication across the brain: networks',name:'Sensory and Motor Networks',short:'Sensory & motor networks',color:'#80ed99',
  where:'The motor and sensory strips, the auditory cortex and the visual areas',
  summary:'These networks handle the traffic with the outside world. The motor and sensory strips on each side are tightly linked to each other and to their twins across the corpus callosum. The visual network at the back and the auditory areas on the sides each form their own tight clusters, which then feed the hub networks.',
  funcs:['Receiving touch, sound and sight','Sending movement commands','Coordinating the two sides of the body','Feeding processed sensations to the hub networks'],
  damage:'A stroke here causes a clear, local loss: weakness, numbness, blindness in part of the visual field or trouble recognizing sounds. Because these networks are so local, the loss is easier to predict than damage to a hub.',
  fact:'The sensory and motor networks are among the first to mature. Their long-range connections are already well formed at birth, while the hub networks keep developing for two decades.',
  view:{az:60,el:40}, zoom:0.9},
 {id:'hw_sync',kind:'hw',mode:'hw',hv:'network',group:'Communication across the brain: parts',name:'Rhythms and Synchrony',short:'Brain rhythms',color:'#e879f9',
  where:'Across the whole network',
  summary:'Fast wiring is not enough: regions must also be in step. Groups of neurons fire in rhythms, from slow delta waves in deep sleep to fast gamma waves during focused attention. When distant regions lock into the same rhythm, their signals arrive at the right moment to be heard, so rhythms act like a shared clock for communication.',
  funcs:['Keeping distant regions in time with each other','Binding features into one perception','Replaying memories during sleep to store them','Shifting attention by changing which regions are in step'],
  damage:'An EEG records these rhythms through the scalp. Seizures appear as abnormally synchronized waves, and the loss of normal rhythms helps diagnose coma and sleep disorders.',
  fact:'The hippocampus “replays” the day’s experiences in fast bursts during deep sleep, which helps move memories into the cortex. This is one reason sleep matters for learning.',
  view:{az:40,el:22}, zoom:1},
 {id:'cs_states',kind:'mind',mode:'mind',lv:'states',group:'States of consciousness',name:'Levels and States of Consciousness',short:'States of consciousness',color:'#8ecae6',
  where:'The whole brain, from the brainstem to the cortex',
  summary:'Doctors describe consciousness along two dimensions. Wakefulness is whether the brain is switched on: eyes open and sleep–wake cycles running. Awareness is whether there is experience: of the world, of thoughts and of oneself. Wakefulness depends mostly on the brainstem, hypothalamus and thalamus. Awareness depends on the cortex and its constant two-way conversation with the thalamus. Choose a state on the map below to see how the brain changes.',
  funcs:['Wakefulness: the brain switched on','Awareness: experience of the world and of oneself','Moving between states every day, through sleep and dreaming','Helping doctors understand patients who cannot speak'],
  hDamage:'In the clinic',
  damage:'Severe brain injury can pull the two dimensions apart. A person may be awake but show no awareness (unresponsive wakefulness), or be fully aware but unable to move (locked-in syndrome). Careful testing matters, because missing awareness in a patient who has it is a serious error.',
  fact:'Careful studies have found that around 40 percent of patients diagnosed as being in a vegetative state actually showed signs of awareness when examined more thoroughly.',
  view:{az:20,el:12}, zoom:1},
 {id:'cs_aras',kind:'mind',mode:'mind',lv:'states',group:'States of consciousness: what keeps us conscious',name:'Brainstem Arousal System',short:'Arousal system',color:'#ff9f1c',
  where:'The upper brainstem (midbrain and upper pons), projecting through the thalamus and hypothalamus to the cortex',
  summary:'A network of neuron clusters in the upper brainstem keeps the cortex switched on. Once called the reticular activating system, it sends signals upward along two routes: through the thalamus, and through the hypothalamus and basal forebrain straight to the cortex. Its messengers include acetylcholine, noradrenaline, serotonin, dopamine and glutamate, joined by histamine and orexin from the hypothalamus.',
  funcs:['Switching the cortex on and keeping it awake','Opening the thalamus to pass signals to the cortex','Shifting the brain between waking and sleeping'],
  damage:'A small injury here, especially in the upper pons and midbrain, can cause coma even when the cortex itself is undamaged. Damage to the cortex, by contrast, must be widespread on both sides to cause coma.',
  fact:'In 1949 Giuseppe Moruzzi and Horace Magoun showed that electrically stimulating this brainstem area turned the brain waves of a sleeping or lightly anesthetized cat into the pattern of a waking brain.',
  view:{az:70,el:8}, at:[0,-0.3,-0.2], zoom:0.75},
 {id:'cs_cthal',kind:'mind',mode:'mind',lv:'states',group:'States of consciousness: what keeps us conscious',name:'Central Thalamus',short:'Central thalamus',color:'#ff70a6',
  where:'Deep in the middle of each thalamus: the intralaminar nuclei',
  summary:'The thalamus is the hub at the center of the brain. Most of it relays particular senses, but a central band of cells, the intralaminar nuclei, sends wide connections to the frontal cortex and the striatum and keeps the cortex active and ready. Together with the cortex it forms loops that run constantly while we are conscious.',
  funcs:['Boosting activity across the frontal cortex','Sustaining attention and effort','Linking the arousal system to the cortex','Running thalamus–cortex loops that support awareness'],
  damage:'Small strokes affecting the central thalamus on both sides can cause long-lasting severe drowsiness, loss of motivation, or coma-like states.',
  fact:'In 2007, doctors placed stimulating electrodes in the central thalamus of a man who had been minimally conscious for six years after an assault. He became able to name objects, eat by mouth and respond more consistently.',
  view:{az:35,el:18}, at:[0,0.12,0], zoom:0.7},
 {id:'cs_pci',kind:'mind',mode:'mind',lv:'states',group:'States of consciousness: measuring awareness',name:'Zap and Zip: Measuring Consciousness',short:'Zap and zip (PCI)',color:'#ffd60a',
  where:'A magnetic pulse to the scalp, with the echo recorded by EEG',
  summary:'How can you tell whether someone is conscious if they cannot respond? One method sends a harmless magnetic pulse (TMS) into the cortex, the “zap”, and records the brain’s echo with EEG. The complexity of the echo is then measured by compressing it, like zipping a computer file, the “zip”. A conscious brain answers with a rich, varied echo that travels through many regions. An unconscious brain answers with a simple wave that stays local, or spreads uniformly, and fades. Press Zap below to compare states.',
  funcs:['Testing consciousness without needing any response','Comparing waking, sleep, anesthesia and brain injury','Detecting hidden awareness in unresponsive patients'],
  hDamage:'In the clinic',
  damage:'The score is called the perturbational complexity index (PCI). Values above about 0.31 have been found in every conscious state tested, and values below it in dreamless sleep and most anesthesia. In some patients thought to be unresponsive, a high score has pointed to hidden consciousness.',
  fact:'The method was developed by Marcello Massimini, Giulio Tononi and colleagues, and the index was first published in 2013.',
  view:{az:20,el:24}, zoom:0.95},
 {id:'cs_covert',kind:'mind',mode:'mind',lv:'states',group:'States of consciousness: measuring awareness',name:'Finding Hidden Awareness',short:'Hidden awareness',color:'#00b4d8',
  where:'Movement-planning and spatial areas of the cortex, read with brain scans or EEG',
  summary:'Some patients who cannot move or speak may still be aware. To find out, doctors ask them, while a brain scan or EEG records, to imagine playing tennis or to imagine walking through the rooms of their home. Imagining tennis activates the supplementary motor area at the top of the brain. Imagining walking through a house activates spatial areas such as the parahippocampal cortex, the posterior parietal cortex and the premotor cortex. If the right areas respond at the right times, again and again, the patient is hearing, understanding and choosing to respond. Some patients have even answered yes-or-no questions this way: tennis for “yes”, home for “no”.',
  funcs:['Detecting awareness without any movement','Letting some patients answer yes-or-no questions','Guiding families and care teams'],
  hDamage:'In the clinic',
  damage:'This hidden ability is called cognitive motor dissociation. In a 2024 study of 353 patients with disorders of consciousness, about one in four of those who showed no outward response to commands followed them on brain scans or EEG.',
  fact:'In 2006, a young woman thought to be in a vegetative state after a road accident was asked, inside a scanner, to imagine playing tennis. Her brain responded just like those of healthy volunteers.',
  view:{az:30,el:30}, zoom:0.95},
 {id:'cs_awake',kind:'mind',mode:'mind',lv:'states',st:'wake',group:'States of consciousness: the states',name:'Fully Awake and Aware',short:'Awake and aware',color:'#ffd166',
  where:'Wakefulness high, awareness high',
  summary:'In ordinary waking life the brainstem keeps the cortex switched on, the thalamus passes the senses through, and the cortex is busy with fast, varied and well-connected activity. Regions far apart stay in conversation, joining sights, sounds, memories and thoughts into one unified experience.',
  funcs:['Experiencing the world through all the senses','Thinking, choosing and remembering','Knowing that you are you'],
  hFuncs:'Signs', hDamage:'In the clinic',
  damage:'Doctors check alertness with simple tests: eye opening, following commands and speaking. The Glasgow Coma Scale scores these from 3, no response at all, to 15, fully alert.',
  fact:'The brain makes up about 2 percent of the body’s weight but uses about 20 percent of its energy.'},
 {id:'cs_rem',kind:'mind',mode:'mind',lv:'states',st:'rem',group:'States of consciousness: the states',name:'Dreaming (REM Sleep)',short:'Dreaming',color:'#ef476f',
  where:'Wakefulness low, awareness partly present',
  summary:'In REM sleep we are cut off from the outside world, yet experience can be vivid. The cortex is active, especially visual and emotional areas, while the prefrontal cortex is quieter, which may be why dreams feel real and strange at the same time. Dreaming shows that awareness and wakefulness can come apart: the body sleeps while the mind experiences.',
  funcs:['Vivid inner experience, cut off from the senses','Emotional and visual areas active','Muscles switched off so dreams are not acted out'],
  hFuncs:'Signs', hDamage:'A closer look',
  damage:'In lucid dreaming the sleeper realizes they are dreaming, and frontal areas involved in self-monitoring become more active than in ordinary dreams.',
  fact:'Dreams also happen outside REM sleep, especially late in the night, but they tend to be shorter and more thought-like.'},
 {id:'cs_nrem',kind:'mind',mode:'mind',lv:'states',st:'nrem',group:'States of consciousness: the states',name:'Dreamless Deep Sleep',short:'Deep sleep',color:'#4361ee',
  where:'Wakefulness low, awareness low',
  summary:'In deep slow-wave sleep the cortex is still alive with activity, but its neurons switch together between brief bursts and silences. Regions lose their ability to talk to one another in a rich, varied way, and experience largely fades. Woken from deep sleep, people usually report nothing, or only a vague thought.',
  funcs:['Experience largely fades','Slow waves sweep across the cortex','Easily reversed: a loud sound wakes you'],
  hFuncs:'Signs', hDamage:'A closer look',
  damage:'Deep sleep is not damage: it is part of every healthy night. It shows that a living, active cortex is not enough for consciousness; the way regions interact matters.',
  fact:'In 2005, scientists showed that a magnetic pulse in deep sleep produces a large wave that stays near where it started, while the same pulse in a waking brain ripples through many connected regions.'},
 {id:'cs_anes',kind:'mind',mode:'mind',lv:'states',st:'anes',group:'States of consciousness: the states',name:'General Anesthesia',short:'Anesthesia',color:'#7b2cbf',
  where:'Wakefulness and awareness switched off by medicine',
  summary:'Anesthetic drugs switch off consciousness reversibly. Many, such as propofol, strengthen the brain’s main calming messenger, GABA. Communication between the front and back of the cortex breaks down, and the thalamus and cortex fall into slow, synchronized rhythms. Different drugs work in different ways: ketamine, for example, leaves the cortex busy and can bring dream-like experiences.',
  funcs:['No response to speech or pain','Front–back communication in the cortex breaks down','Fully reversible when the drug wears off'],
  hFuncs:'Signs', hDamage:'In the clinic',
  damage:'Rarely, a patient has some awareness during surgery under general anesthesia; estimates range from about 1 in 1,000 to 1 in 19,000 operations. Careful dosing and, in some cases, brain monitors help prevent it.',
  fact:'The first public demonstration of surgery under ether anesthesia took place at Massachusetts General Hospital in Boston on October 16, 1846.'},
 {id:'cs_coma',kind:'mind',mode:'mind',lv:'states',st:'coma',group:'States of consciousness: the states',name:'Coma',short:'Coma',color:'#6c757d',
  where:'Wakefulness absent, awareness absent',
  summary:'In coma both dimensions are lost: the eyes stay closed, there are no sleep–wake cycles, and the person cannot be roused, even by pain. Coma usually results from damage to the brainstem arousal system, or from widespread injury to both sides of the brain, for example after cardiac arrest, trauma or poisoning.',
  funcs:['Eyes closed; cannot be woken','No sleep–wake cycles','Some reflexes, such as breathing, may remain'],
  hFuncs:'Signs', hDamage:'In the clinic',
  damage:'Coma rarely lasts longer than two to four weeks. People then recover, move into an unresponsive or minimally conscious state, or, in the most severe cases, brain death is confirmed. Brain death is different from coma: all brain function, including the brainstem, has permanently stopped.',
  fact:'The Glasgow Coma Scale, created by Graham Teasdale and Bryan Jennett in 1974, is used in hospitals around the world.'},
 {id:'cs_uws',kind:'mind',mode:'mind',lv:'states',st:'uws',group:'States of consciousness: the states',name:'Unresponsive Wakefulness (Vegetative State)',short:'Unresponsive wakefulness',color:'#90a4ae',
  where:'Wakefulness present, no outward signs of awareness',
  summary:'Here the brainstem works but awareness shows no outward signs. The eyes open and close in sleep–wake cycles, breathing is normal and reflexes remain, but the person does not follow commands or respond with purpose. Scans show the brainstem and hypothalamus working, while the networks of the frontal and parietal cortex and their links with the thalamus are badly disrupted.',
  funcs:['Eyes open; sleep–wake cycles','Reflexes, but no purposeful response','Islands of activity in sensory areas'],
  hFuncs:'Signs', hDamage:'Hidden awareness',
  damage:'Some patients in this state have hidden awareness. In 2006, a woman who could not respond was asked in a scanner to imagine playing tennis; her brain showed the same activity as healthy volunteers. In a 2024 study, about 1 in 4 patients who could not respond showed such hidden signs of following commands.',
  fact:'The newer name, unresponsive wakefulness syndrome, was proposed in 2010 to avoid the word “vegetative”, which can wrongly suggest that a person is less than human.'},
 {id:'cs_mcs',kind:'mind',mode:'mind',lv:'states',st:'mcs',group:'States of consciousness: the states',name:'Minimally Conscious State',short:'Minimally conscious',color:'#06d6a0',
  where:'Wakefulness present, awareness partial and fluctuating',
  summary:'Some patients show clear but inconsistent signs of awareness: following a simple command one minute but not the next, tracking a face with their eyes, or smiling at a familiar voice. Scans show thalamus–cortex loops that partly work, and a default mode network that is still partly connected.',
  funcs:['Follows simple commands, but not every time','Tracks faces or objects with the eyes','Emotional responses to familiar people'],
  hFuncs:'Signs', hDamage:'In the clinic',
  damage:'Recovery is more likely than from unresponsive wakefulness, and it can continue for months or years. Treatments include the medicine amantadine, which sped recovery in a 2012 trial after traumatic brain injury, and, in research studies, stimulation of the thalamus or cortex.',
  fact:'The minimally conscious state was formally defined in 2002 by Joseph Giacino and colleagues.'},
 {id:'cs_lis',kind:'mind',mode:'mind',lv:'states',st:'lis',group:'States of consciousness: the states',name:'Locked-in Syndrome',short:'Locked-in syndrome',color:'#f77f00',
  where:'Wakefulness high, awareness high, but almost no movement',
  summary:'Here a person is fully awake and fully aware, yet almost completely paralyzed. Damage to the front part of the pons cuts the motor pathways to the body and face, while the arousal system behind it and the whole cortex are spared. Usually only blinking and up-and-down eye movements remain, and these become the way to communicate.',
  funcs:['Fully awake and aware','Body and face paralyzed','Blinking and vertical eye movements remain'],
  hFuncs:'Signs', hDamage:'In the clinic',
  damage:'Locked-in syndrome can be mistaken for coma or unresponsiveness, so doctors ask patients to look up and down or blink on command. Brain–computer interfaces are now helping some locked-in patients to communicate.',
  fact:'Journalist Jean-Dominique Bauby dictated a whole book, The Diving Bell and the Butterfly (1997), letter by letter by blinking his left eyelid.'},
 {id:'cs_moment',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness',name:'A Moment of Awareness',short:'A moment of awareness',color:'#ffc145',
  where:'From the eyes to the whole cortex, in about half a second',
  summary:'What happens in the brain when you consciously see something? Press play to follow a word flashed before the eyes, in slow motion. Within a tenth of a second, signals sweep from the eyes to the back of the brain and on to areas that recognize shapes. Whether the word reaches awareness depends on what happens next. If it is seen, activity ignites across the brain and is shared widely. If it is not seen, the activity fades away.',
  funcs:['Turning light into a recognized object in under a fifth of a second','Sharing what is seen with memory, language and planning','Letting much processing happen without awareness'],
  hDamage:'When it goes wrong',
  damage:'Brain damage can split seeing from awareness. In blindsight, damage to the primary visual cortex leaves people blind in part of their vision, yet they can still point to or avoid objects there that they say they cannot see.',
  fact:'In masking experiments, a word flashed for about 30 milliseconds and then covered by a pattern is not consciously seen, yet it can still speed up responses to related words.',
  view:{az:38,el:10}, at:[0,-0.05,0.15], zoom:1.05},
 {id:'cs_sweep',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness: the steps',name:'The First Sweep',short:'First sweep',color:'#4cc9f0',
  where:'Eyes → thalamus (LGN) → primary visual cortex → shape areas in the temporal lobe',
  summary:'Light on the retina becomes nerve signals that travel along the optic nerves to a relay in the thalamus, the lateral geniculate nucleus, and on to the primary visual cortex at the back of the brain. From there a fast forward wave climbs a ladder of visual areas, each detecting more complex features: edges, then shapes and colors, then whole objects, faces and words. This first sweep takes about a tenth to a fifth of a second and, on its own, does not seem to produce awareness.',
  funcs:['Carrying the image from the eyes to the cortex','Detecting edges, colors and motion','Recognizing objects, faces and words'],
  damage:'Damage along this path causes loss of vision in a matching part of the visual field. Damage to the shape areas of the temporal lobe can cause visual agnosia: seeing clearly but being unable to recognize objects or faces.',
  fact:'Signals reach the primary visual cortex roughly 50 to 70 milliseconds after light hits the eye.',
  view:{az:55,el:8}, at:[0,-0.1,0.05], zoom:1},
 {id:'cs_recur',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness: the steps',name:'Recurrent Loops',short:'Recurrent loops',color:'#2ec4b6',
  where:'Back-and-forth signals among the visual areas of the posterior cortex',
  summary:'After the first sweep, higher visual areas send signals back down to earlier ones, and neighboring areas talk sideways. These recurrent loops, from roughly 80–100 to 300 milliseconds, bind features into one object: this red, round, shiny thing is an apple. Many researchers think this local back-and-forth in the posterior cortex is where the contents of visual experience take shape.',
  funcs:['Binding color, shape and position into one object','Sharpening and correcting the first impression','Building the contents of what we see'],
  damage:'Disrupting the loops can block awareness. A magnetic pulse over the visual cortex about 80 to 100 milliseconds after an image appears can stop people from seeing it at all.',
  fact:'Activity linked to consciously seeing something appears over the back of the head at about 200 milliseconds. Researchers call it the visual awareness negativity.',
  view:{az:140,el:15}, at:[0,0,-0.45], zoom:0.85},
 {id:'cs_hotzone',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness: the steps',name:'The Posterior Hot Zone',short:'Posterior hot zone',color:'#ff8c42',
  where:'The back of the cortex: parietal, temporal and occipital lobes',
  summary:'Brain-injury and stimulation studies point to the back of the cortex as especially important for the contents of experience: faces, colors, sounds and the feeling of space. Stimulating these areas during surgery can trigger experiences such as flashes of light, faces or a sense of movement, while stimulating much of the prefrontal cortex usually does not.',
  funcs:['Shaping the contents of experience: sights, sounds, touch','Representing space, faces and objects','Linking the senses into one scene'],
  damage:'Losing parts of this zone removes specific contents. Damage to color area V4 can make the world appear in shades of grey (achromatopsia), and damage to motion area MT can make moving things look like a series of still snapshots (akinetopsia).',
  fact:'Whether the back or the front of the brain matters most for consciousness is one of the liveliest debates in the field. A large study comparing two leading theories, published in 2025, found evidence that challenged parts of both.',
  view:{az:150,el:20}, at:[0,0.1,-0.3], zoom:0.95},
 {id:'cs_ignite',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness: the steps',name:'Ignition: the Global Workspace',short:'Ignition',color:'#ffd60a',
  where:'Prefrontal and parietal hubs linked by long-range white-matter fibers',
  summary:'According to the global workspace theory, a piece of information becomes conscious when it “ignites”: activity suddenly surges and spreads to a network of prefrontal and parietal hubs, which hold it and broadcast it across the brain. It then becomes available to memory, speech, reasoning and decisions. Ignition is all-or-none, starts around 300 milliseconds, and is marked by a large brain wave called the P3b, although recent studies suggest this wave may reflect reporting what was seen more than seeing itself.',
  funcs:['Broadcasting one selected piece of information brain-wide','Holding it in mind (working memory)','Making it available for speech, memory and action'],
  damage:'Disruption of these frontal and parietal networks is common in unresponsive patients. In unresponsive patients, these frontal and parietal hubs are often among the most disrupted areas.',
  fact:'Bernard Baars proposed the global workspace idea in 1988. Stanislas Dehaene and Jean-Pierre Changeux later developed it into a detailed brain model.',
  view:{az:35,el:30}, at:[0,0.25,0.05], zoom:0.95},
 {id:'cs_thalcx',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness: the steps',name:'Thalamus–Cortex Loops',short:'Thalamus–cortex loops',color:'#ff70a6',
  where:'The thalamus, especially the pulvinar at its back, linked in loops with the cortex',
  summary:'The cortex never works alone. Each area is linked in two-way loops with a partner region of the thalamus. The pulvinar, at the back of the thalamus, helps visual areas fall into step and pass information to one another, and the central thalamus keeps the frontal cortex engaged. Fast gamma rhythms, around 40 waves a second, appear when distant areas work together on what we are aware of.',
  funcs:['Coordinating the timing of cortical areas','Helping attention select what reaches awareness','Keeping the cortex active and connected'],
  damage:'Anesthesia and severe brain injury both disrupt these loops. Restoring activity in the thalamus can partly restore responsiveness.',
  fact:'In the visual relay of the thalamus, connections arriving back from the cortex far outnumber those arriving from the eyes.',
  view:{az:60,el:20}, at:[0,0.08,-0.1], zoom:0.75},
 {id:'cs_claustrum',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness: the steps',name:'The Claustrum',short:'Claustrum',color:'#b388ff',
  where:'A thin sheet of grey matter beneath the insula, on each side',
  summary:'The claustrum is a thin, hidden sheet of neurons beneath the insula, connected in both directions with almost every area of the cortex. Francis Crick and Christof Koch suggested it might act like an orchestra conductor, coordinating the cortex. Its true role is still being studied; current evidence suggests it helps with attention and with coordinating activity across the cortex.',
  funcs:['Two-way links with nearly all of the cortex','Possibly coordinating activity across regions','Helping attention and focus'],
  damage:'In one patient in 2014, electrical stimulation near the left claustrum during epilepsy testing repeatedly caused a brief loss of consciousness that ended when the stimulation stopped. One case cannot prove its role, and the claustrum is still poorly understood.',
  fact:'Francis Crick, co-discoverer of the structure of DNA, was still revising his paper on the claustrum shortly before he died in 2004.',
  view:{az:75,el:12}, at:[0.2,0.02,0.05], zoom:0.75},
 {id:'cs_cbl',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness: a surprising exception',name:'The Cerebellum: a Surprising Exception',short:'Cerebellum exception',color:'#27bfcc',
  where:'Below the back of the cerebrum',
  summary:'The cerebellum holds about 69 billion neurons, around four out of every five in the brain, yet it seems to contribute little to awareness itself. People with cerebellar damage lose coordination, not consciousness. Its circuits are arranged as many parallel modules that do not combine information the way the cortex does. This suggests that the way neurons are connected matters more than how many there are.',
  funcs:['Coordinating movement and balance','Fine-tuning timing and some thinking','Working mostly outside awareness'],
  damage:'Damage to the cerebellum causes clumsiness, unsteady walking, slurred speech and sometimes changes in thinking and mood, but awareness remains.',
  fact:'In 2014, doctors in China described a 24-year-old woman born without a cerebellum. She was fully conscious and had only moderate problems with movement and speech.',
  view:{az:140,el:10}, at:[0,-0.35,-0.55], zoom:0.75},
 {id:'cs_blind',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness: when seeing and knowing split',name:'Blindsight',short:'Blindsight',color:'#f15bb5',
  where:'A second visual route: eye → superior colliculus → pulvinar → motion area (MT) and amygdala, bypassing the primary visual cortex',
  summary:'When the primary visual cortex (V1) on one side is destroyed, a person becomes blind in the opposite half of their vision. Yet some of these patients, when asked to guess, can point to objects, tell which way something is moving, or even sense the emotion on a face in the blind half, far better than chance, while insisting they see nothing. Smaller pathways carry some information around the damage, through the midbrain and the thalamus, to other visual areas. Blindsight shows that the brain can use what the eyes see without the person being aware of it.',
  funcs:['Guiding the eyes and hand toward things not consciously seen','Detecting motion and sudden changes','Sensing emotional faces through a fast route to the amygdala'],
  hDamage:'What it teaches',
  damage:'Blindsight is strong evidence that V1 and the feedback loops through it are needed for normal visual awareness, while a good deal of visual processing can happen without them.',
  fact:'The term “blindsight” was coined by Lawrence Weiskrantz and colleagues in 1974. A patient known as TN, blind after two strokes, later walked down a cluttered corridor, stepping around every obstacle, without knowing how.',
  view:{az:100,el:12}, at:[0,-0.05,-0.2], zoom:0.9},
 {id:'cs_split',kind:'mind',mode:'mind',lv:'moment',group:'A moment of awareness: when seeing and knowing split',name:'The Split Brain',short:'Split brain',color:'#f4a261',
  where:'The corpus callosum: the bridge of about 200 million fibers joining the two hemispheres',
  summary:'The two halves of the cortex share what they know through the corpus callosum. To control severe epilepsy, some patients had it cut. Afterwards they seemed quite normal in daily life, but careful tests revealed something remarkable. A word flashed to the left half of vision reaches only the right hemisphere. The patient says they saw nothing, because speech is controlled mostly by the left hemisphere. Yet their left hand, controlled by the right hemisphere, can pick out the matching object by touch. Each half could perceive and respond, but could not share with the other.',
  funcs:['Sharing sensations, memories and plans between the two halves','Joining the two halves of the visual field into one scene','Coordinating the two hands'],
  hDamage:'What it teaches',
  damage:'Split-brain studies show how much awareness depends on communication between brain areas. Yet patients still experience themselves as one person, and researchers still debate how this unity is kept.',
  fact:'Roger Sperry received a share of the 1981 Nobel Prize in Physiology or Medicine for his split-brain research, carried out with Michael Gazzaniga and others.',
  view:{az:-30,el:42}, at:[0,0.2,0], zoom:0.95},
 {id:'cs_networks',kind:'mind',mode:'mind',lv:'networks',group:'Networks of the mind',name:'Networks of the Mind',short:'Networks of the mind',color:'#80ed99',
  where:'Large sets of distant regions that work together',
  summary:'Our awareness is shaped by large networks: sets of distant regions that rise and fall together. The default mode network supports the inner world of memories, plans and self-reflection. The central executive and attention networks direct the mind to tasks and to the world around us. The salience network notices what matters and switches between them. Use the switch below to turn the mind inward or outward.',
  funcs:['Turning attention inward or outward','Holding goals and focusing on tasks','Noticing what matters and switching modes','Reflecting on our own thoughts'],
  hDamage:'When it goes wrong',
  damage:'Changes in these networks are seen in depression, ADHD, anxiety and dementia, and in disorders of consciousness. In Alzheimer’s disease, the default mode network is among the first to be affected.',
  fact:'Networks are mapped by noticing which brain areas rise and fall together, for example while a person simply rests in a scanner.',
  view:{az:28,el:24}, zoom:1},
 {id:'cs_dmn',kind:'mind',mode:'mind',lv:'networks',group:'Networks of the mind: the networks',name:'Default Mode Network',short:'Default mode network',color:'#ffc145',
  where:'Medial prefrontal cortex, posterior cingulate and precuneus, angular gyrus, lateral temporal cortex and hippocampus',
  summary:'When you are not focused on a task, but remembering, imagining the future, daydreaming or thinking about yourself and others, a set of regions along the middle of the brain becomes more active. This default mode network supports our inner life: our personal story, our plans, and our sense of what others think. It quiets down when we focus on a demanding task.',
  funcs:['Remembering your own past','Imagining the future and planning','Thinking about yourself and about other people','Mind-wandering and daydreaming'],
  damage:'Overactive, “sticky” self-focused thinking in this network is linked to rumination in depression. It is also one of the first networks affected in Alzheimer’s disease.',
  fact:'In a 2010 study that asked people about their thoughts through a phone app, minds were wandering in nearly half of the moments sampled, and people were less happy when they were.',
  view:{az:15,el:35}, zoom:1},
 {id:'cs_cen',kind:'mind',mode:'mind',lv:'networks',group:'Networks of the mind: the networks',name:'Central Executive Network',short:'Central executive',color:'#4895ef',
  where:'Dorsolateral prefrontal cortex and posterior parietal cortex',
  summary:'When you focus on a task, such as solving a sum, following directions or making a decision, the central executive network takes charge. Linking the side of the prefrontal cortex with the parietal cortex, it holds information in working memory, works with it and keeps you on track toward a goal, while the default mode network quiets.',
  funcs:['Working memory: holding information in mind','Planning and solving problems','Keeping attention on a goal','Self-control and flexible thinking'],
  damage:'Weakness in this network is linked to trouble with focus and planning, as in ADHD and after frontal brain injury.',
  fact:'Working memory can hold only about four chunks of information at a time, which is why grouping a phone number into chunks makes it easier to remember.',
  view:{az:40,el:25}, zoom:1},
 {id:'cs_sal',kind:'mind',mode:'mind',lv:'networks',group:'Networks of the mind: the networks',name:'Salience Network',short:'Salience network',color:'#ef476f',
  where:'Anterior insula and dorsal anterior cingulate cortex',
  summary:'The salience network notices what matters right now, such as a sudden sound, a pang of pain or your name across a room, and switches the brain between the inward default mode network and the outward executive network. Through the insula it also monitors the body’s inner state: heartbeat, breathing and gut feelings.',
  funcs:['Detecting what is important or surprising','Switching between inward and outward modes','Sensing the body’s inner signals'],
  damage:'Changes in this network are linked to anxiety, addiction and chronic pain. It is affected early in behavioral variant frontotemporal dementia, a form of dementia that changes personality and empathy.',
  fact:'This network is rich in large spindle-shaped neurons, called von Economo neurons, found mostly in the anterior insula and anterior cingulate.',
  view:{az:60,el:15}, zoom:0.9},
 {id:'cs_dan',kind:'mind',mode:'mind',lv:'networks',group:'Networks of the mind: the networks',name:'Attention Networks',short:'Attention networks',color:'#06d6a0',
  where:'Dorsal: frontal eye fields and intraparietal sulcus. Ventral: temporoparietal junction and inferior frontal cortex, mainly on the right',
  summary:'Attention decides much of what enters awareness. The dorsal attention network directs attention on purpose, like searching for a friend in a crowd, and controls where the eyes move. The ventral attention network, stronger on the right side, catches unexpected events and pulls attention toward them.',
  funcs:['Choosing where to look and what to notice','Holding attention on a location or object','Catching unexpected events'],
  damage:'After a stroke in the right parietal lobe, some people ignore the left side of the world, for example eating only the food on the right side of the plate. This is called hemispatial neglect.',
  fact:'In a famous 1999 experiment, about half of the viewers who were counting basketball passes failed to notice a person in a gorilla suit walking through the scene.',
  view:{az:50,el:30}, zoom:1},
 {id:'cs_meta',kind:'mind',mode:'mind',lv:'networks',group:'Networks of the mind: the networks',name:'Metacognition: Knowing That You Know',short:'Metacognition',color:'#b388ff',
  where:'The front of the prefrontal cortex (frontopolar cortex), working with the cingulate and insula',
  summary:'People can not only know things but know that they know: judge how confident they are and reflect on their own thoughts. This self-monitoring relies especially on the very front of the prefrontal cortex. It lets us notice mistakes, change our minds and examine our motives.',
  funcs:['Judging confidence in what we know','Noticing and correcting mistakes','Reflecting on our own thoughts and motives'],
  damage:'Brain damage, often on the right side, can leave people unaware of their own problems. This is called anosognosia: a person with a paralyzed arm may insist that they can move it normally.',
  fact:'In a 2010 study, people with more grey matter in the frontopolar cortex tended to be better at judging whether their own answers were right.',
  view:{az:10,el:15}, at:[0,0.15,0.4], zoom:0.85},
 {id:'cs_origin',kind:'mind',mode:'mind',lv:'origin',group:'What is consciousness?',name:'What Is Consciousness?',short:'What is consciousness?',color:'#f4978e',
  where:'From the brainstem to the cortex, working as a whole',
  summary:'Consciousness is your inner experience: everything it is like to be you right now. It includes the sight of these words, the sounds around you, the feeling of your body, your thoughts, and the sense that you are the one having them. No single spot in the brain “makes” it. The brainstem and thalamus act like a power switch that makes experience possible, areas of the cortex shape what it is about, and connections between regions bind it into one. Use the buttons below to explore each layer.',
  funcs:['Experiencing the world: sights, sounds, touch, taste and smell','Experiencing ourselves: our body, feelings and thoughts','Joining everything into one moment of experience','Knowing that we are aware, and choosing what to do'],
  hDamage:'What injuries teach',
  damage:'Injuries show how closely experience depends on the brain. Damage to a tiny area of the upper brainstem can cause coma. Damage to a small area of the cortex can remove one part of experience, such as color or faces, and leave the rest.',
  fact:'The word “conscious” comes from the Latin conscius, “knowing together with”. The related Latin word conscientia gave English both “consciousness” and “conscience”.',
  view:{az:20,el:14}, zoom:1},
 {id:'cs_power',kind:'mind',mode:'mind',lv:'origin',ol:'pow',group:'What is consciousness?: where experience comes from',name:'The Power Switch: Brainstem and Thalamus',short:'The power switch',color:'#ff9f1c',
  where:'The top of the pons and the midbrain (the tegmentum), and the central (intralaminar) nuclei of the thalamus',
  summary:'Before there can be any experience, the brain must be switched on. A small area in the upper brainstem, together with the central nuclei of the thalamus, works like a power switch for the cortex. It does not supply what you experience. It makes experience possible. Doctors call these the enabling conditions of consciousness.',
  funcs:['Keeping the cortex switched on and ready','Carrying the brainstem’s wake-up signals to the cortex','Making it possible to be aware of anything at all'],
  damage:'A stroke or bleed no bigger than a grape in the upper brainstem can cause coma, while much larger injuries to the cortex may not. This is why doctors check brainstem reflexes, such as how the pupils respond to light, in a patient who cannot respond.',
  fact:'In 2016, researchers mapped strokes that caused coma and found that most hit one small area at the top of the pons. In healthy brains, that area is wired to two regions of the cortex: the anterior insula and the front of the cingulate.',
  view:{az:60,el:10}, at:[0,-0.28,-0.1], zoom:0.9},
 {id:'cs_content',kind:'mind',mode:'mind',lv:'origin',ol:'con',group:'What is consciousness?: where experience comes from',name:'The Contents of Experience',short:'Contents of experience',color:'#4cc9f0',
  where:'Specialized areas of the cortex, many of them toward the back of the brain',
  summary:'What you experience, its contents, depends on specialized areas of the cortex. One area helps you see color, another motion, another faces; others give sound, touch and words. Damage to one of them can remove that single part of experience while leaving the rest, and gently stimulating one during surgery can change it.',
  funcs:['Color: area V4','Motion: area MT (also called V5)','Faces: the fusiform face area','Sound: the auditory cortex','Touch: the somatosensory cortex'],
  damage:'After damage to area V4, some people see the world only in shades of grey (cerebral achromatopsia). After damage to area MT, one patient saw moving things as a series of still snapshots, so pouring tea looked like a frozen column. After damage to the face area, people may not recognize even close family by their faces (prosopagnosia).',
  fact:'In 2012, doctors gently stimulated a patient’s face area while preparing for epilepsy surgery. He told them, “You just turned into somebody else”: the doctor’s face seemed to change, while other things in the room looked normal.',
  view:{az:110,el:4}, at:[0,-0.08,-0.15], zoom:0.95},
 {id:'cs_unity',kind:'mind',mode:'mind',lv:'origin',group:'What is consciousness?: where experience comes from',name:'Binding It All Together',short:'Binding it together',color:'#06d6a0',
  where:'Loops between the thalamus and the cortex, and long fibers linking distant areas, including the corpus callosum',
  summary:'Color, shape, motion and sound are handled in different places, yet you experience one red ball bouncing with one thud, all at once. How the brain joins them is called the binding problem. Part of the answer seems to lie in two-way loops between the thalamus and the cortex, and in groups of neurons firing in step, so that signals about the same thing are tied together in time.',
  funcs:['Joining color, shape and motion into one object','Matching what you see with what you hear','Keeping one unified view of the world from moment to moment'],
  damage:'In Bálint syndrome, after damage to both parietal lobes, people can see only one object at a time and struggle to tell where it is. Under anesthesia, communication between the front and the back of the cortex breaks down as awareness is lost.',
  fact:'The brain also lines up the senses in time. Light reaches the eyes faster than sound reaches the ears, and the brain handles them at different speeds, yet a friend’s voice and moving lips usually seem perfectly in step.',
  view:{az:30,el:22}, zoom:1},
 {id:'cs_self',kind:'mind',mode:'mind',lv:'origin',ol:'self',group:'What is consciousness?: the self and the will',name:'The Sense of Self',short:'The sense of self',color:'#f15bb5',
  where:'The insula, the temporoparietal junction, the premotor and parietal cortex, and the midline of the brain',
  summary:'Part of consciousness is the sense of being a self: this body is mine, I am inside it looking out, and these thoughts are my own. The insula reads the body’s inner signals, such as heartbeat and breathing. Premotor and parietal areas combine sight and touch to tell which body is yours. The temporoparietal junction helps place you inside your body, and areas along the midline support thinking about yourself.',
  funcs:['Feeling that your body belongs to you','Sensing your body from within: heartbeat, breathing, hunger','Feeling located inside your body','Reflecting on yourself and your own story'],
  damage:'After some strokes on the right side of the brain, people may deny that their own arm belongs to them (somatoparaphrenia). Stimulation of, or damage to, the temporoparietal junction can cause out-of-body experiences.',
  fact:'In 2002, doctors stimulating the right angular gyrus of a patient before epilepsy surgery found that she felt she was floating near the ceiling, looking down at her own legs.',
  view:{az:-55,el:14}, zoom:0.95},
 {id:'cs_will',kind:'mind',mode:'mind',lv:'origin',group:'What is consciousness?: the self and the will',name:'Choosing and Acting',short:'Choosing and acting',color:'#ffd166',
  where:'The supplementary and pre-supplementary motor areas, the parietal cortex and the prefrontal cortex',
  summary:'You also experience yourself as an agent: you decide, then act. The supplementary motor area, on top of the brain in front of the motor strip, helps prepare actions you start yourself. The parietal cortex helps produce the feeling of wanting to move, and the prefrontal cortex weighs choices against goals and values. Famous experiments have asked when, in the brain, a decision begins.',
  funcs:['Preparing movements you start yourself','The feeling of intending, and of being the one who acts','Weighing options, and stopping an action before it happens'],
  damage:'In alien hand syndrome, after damage to the supplementary motor area or the corpus callosum, a hand may do things the person did not intend, such as unbuttoning a shirt that the other hand is buttoning.',
  fact:'In 2009, French surgeons found that gently stimulating the parietal cortex gave patients a conscious wish to move, while stimulating the premotor cortex made them move without being aware they had moved.',
  view:{az:25,el:48}, zoom:0.95},
 {id:'cs_seat',kind:'mind',mode:'mind',lv:'origin',group:'What is consciousness?: the big questions',name:'Searching for the Seat of Consciousness',short:'Searching for the seat',color:'#c77dff',
  where:'Proposed over the centuries: the fluid-filled ventricles, the pineal gland, the upper brainstem, and the front or the back of the cortex',
  summary:'For centuries thinkers asked where the mind meets the body. Ancient physicians pointed to the fluid-filled spaces of the brain, and René Descartes chose the small pineal gland. In the 1950s Wilder Penfield pointed to a central core in the upper brainstem and thalamus. Today most scientists search not for a single seat but for the patterns of activity that go along with experience, and they debate whether the front or the back of the cortex matters most.',
  funcs:['Showing how ideas about mind and brain have changed','Explaining why no single “seat” has been found','Showing how scientists search today'],
  hDamage:'What we have learned',
  damage:'Each proposal taught something. The pineal gland turned out to make the sleep hormone melatonin. Penfield’s central core matches what we now know about the power switch. And while damage to the brainstem can switch consciousness off, no one has found a single small area that by itself creates all of experience.',
  fact:'Descartes chose the pineal gland partly because it is single and sits near the middle of the brain, while most brain parts come in pairs. He reasoned that the soul, being one, should act through one place.',
  view:{az:40,el:16}, zoom:0.95},
 {id:'cs_hard',kind:'mind',mode:'mind',lv:'origin',group:'What is consciousness?: the big questions',name:'Mind, Brain and Soul: The Hard Problem',short:'Mind, brain and soul',color:'#90e0ef',
  where:'The whole person',
  summary:'Science can map which brain activity goes along with each experience, and those maps grow more detailed every year. But finding what goes along with experience is not the same as explaining why there is experience at all: why seeing red looks like anything to you. The philosopher David Chalmers called this the hard problem of consciousness. It remains unsolved, and it leads to the deep question of how mind and brain are related.',
  funcs:['Separating what science can measure from what it has not explained','Telling apart “goes along with” and “explains”','Thinking about how mind, brain and soul relate'],
  hDamage:'Different answers',
  damage:'Some hold that the mind is nothing but brain activity. Others hold that the mind cannot be fully reduced to matter. Christians have long held that a person is a unity of body and soul, created by God, with the brain as the God-given instrument of thought and experience in this life.',
  fact:'Wilder Penfield, the surgeon who mapped the human cortex by stimulating it in awake patients, concluded in his 1975 book The Mystery of the Mind that brain activity alone did not seem to explain the mind.',
  view:{az:20,el:22}, zoom:1},
 {id:'cs_mind',kind:'mind',mode:'mind',lv:'mindw',group:'How the mind works',name:'How the Mind Works',short:'How the mind works',color:'#e9c46a',
  where:'The whole brain, from molecules to networks',
  summary:'Your mind is everything you do inwardly: perceiving, remembering, imagining, feeling, reasoning and choosing. In this life all of it depends on the brain, which is organized in levels, like letters forming words, words forming sentences and sentences forming a story. Chemical messengers pass signals between neurons; neurons form circuits; circuits join into brain-wide networks; and the networks work together as one mind. Use the buttons below to move up through the levels.',
  funcs:['Taking in the world: perceiving and paying attention','Keeping the past: learning and remembering','Thinking ahead: imagining, planning and predicting','Feeling and valuing: emotions that guide choices','Deciding and acting'],
  hDamage:'When it goes wrong',
  damage:'Because the mind depends on every level, problems at any level can affect it: a chemical imbalance, the loss of neurons in dementia, a damaged circuit after a stroke, or poorly coordinated networks in some mental illnesses. Many of these can be treated, and the brain can often adapt.',
  fact:'The brain is only about 2 percent of the body’s weight, yet it uses about 20 percent of the body’s energy, even at rest.',
  view:{az:20,el:14}, zoom:1},
 {id:'cs_lvmol',kind:'mind',mode:'mind',lv:'mindw',ml:'mol',group:'How the mind works: from molecules to mind',name:'Level 1: Molecules and Synapses',short:'Molecules and synapses',color:'#80ed99',
  where:'At the synapses: tiny gaps where one neuron passes a signal to the next',
  summary:'At the smallest level, the mind runs on chemistry. When a neuron fires, it releases chemical messengers called neurotransmitters into the synapse, the tiny gap between it and the next neuron. Glutamate usually excites the next cell, and GABA usually calms it. Others, such as dopamine and serotonin, tune whole regions. Learning changes the strength of synapses.',
  funcs:['Passing signals from neuron to neuron','Exciting (glutamate) or calming (GABA) the next cell','Tuning mood, alertness and motivation (dopamine, serotonin, noradrenaline)','Storing learning as stronger or weaker synapses'],
  damage:'Many medicines for the mind work at this level. Antidepressants, anxiety medicines and anesthetics change how particular messengers are released, received or cleared. Some poisons and drugs of abuse act here too.',
  fact:'There are roughly 100 trillion or more synapses in the adult brain, hundreds of times the number of stars in our galaxy.',
  view:{az:60,el:24}, zoom:0.9},
 {id:'cs_lvneu',kind:'mind',mode:'mind',lv:'mindw',ml:'neu',group:'How the mind works: from molecules to mind',name:'Level 2: Neurons',short:'Neurons',color:'#4cc9f0',
  where:'About 86 billion neurons throughout the brain, each linked to thousands of others',
  summary:'Each neuron adds up the thousands of signals it receives. If the total crosses a threshold, it fires a brief electrical spike down its axon; if not, it stays quiet. A single neuron does not think or feel. Yet the pattern of which neurons fire, and when, carries information about sights, sounds, memories and plans.',
  funcs:['Adding up thousands of inputs','Firing all-or-none spikes, up to hundreds a second','Sending signals at up to about 120 meters per second','Coding information in patterns of firing'],
  damage:'When neurons are lost, as in Alzheimer’s or Parkinson’s disease, the abilities their circuits supported decline. The brain can compensate for a time, which is why symptoms often appear only after much damage has occurred.',
  fact:'In 2005, researchers recording from single neurons in patients awaiting epilepsy surgery found a neuron that fired for many different pictures of one particular actress, and even for her written name. Such “concept cells” respond to an idea, not just an image.',
  view:{az:30,el:20}, zoom:1},
 {id:'cs_lvcir',kind:'mind',mode:'mind',lv:'mindw',ml:'cir',group:'How the mind works: from molecules to mind',name:'Level 3: Circuits',short:'Circuits',color:'#ff9f1c',
  where:'Local circuits in the cortex, and loops through the hippocampus, basal ganglia, thalamus and cerebellum',
  summary:'Neurons work in small teams called circuits. A circuit in the hippocampus maps where you are; a loop through the basal ganglia selects which action to take; a loop through the cerebellum fine-tunes movements and timing. Each circuit does a job no single neuron could do.',
  funcs:['Mapping places and finding the way (hippocampus)','Choosing between actions and forming habits (basal ganglia)','Timing and smoothing movements and thoughts (cerebellum)','Processing details in columns of the cortex'],
  damage:'When one circuit fails, a specific ability is affected. In Parkinson’s disease, the loss of dopamine in the basal ganglia loop makes it hard to start movements, while understanding stays intact.',
  fact:'In 1971 John O’Keefe found “place cells” in the hippocampus that fire when an animal is in a particular spot. In 2005 May-Britt and Edvard Moser found “grid cells” that work like the lines on a map. They shared the 2014 Nobel Prize.',
  view:{az:40,el:14}, zoom:0.95},
 {id:'cs_lvnet',kind:'mind',mode:'mind',lv:'mindw',ml:'net',group:'How the mind works: from molecules to mind',name:'Level 4: Networks',short:'Networks',color:'#b388ff',
  where:'Sets of distant regions linked by long fibers of white matter',
  summary:'Circuits in distant parts of the brain join into large networks that rise and fall together. One network turns attention to the outside world, another supports memory and reflection, another notices what matters and switches between them. Networks coordinate through long white-matter fibers and through shared rhythms, like musicians keeping time.',
  funcs:['Combining many circuits into one task','Directing attention outward or inward','Switching between modes of thinking','Keeping distant regions in step'],
  damage:'Changes in how networks connect are found in depression, ADHD, autism and schizophrenia. Damage to the white matter, for example in multiple sclerosis or after a head injury, can slow thinking even when the regions themselves are intact.',
  fact:'The brain’s white matter, the wiring between regions, contains well over 100,000 kilometers of fibers: enough to wrap around the Earth more than twice.',
  view:{az:28,el:24}, zoom:1},
 {id:'cs_lvall',kind:'mind',mode:'mind',lv:'mindw',ml:'all',group:'How the mind works: from molecules to mind',name:'Level 5: The Whole Mind',short:'The whole mind',color:'#f4978e',
  where:'The whole brain, working in the whole person',
  summary:'At the top level, all of this works together as one mind. Reading this sentence uses vision, language, memory, attention and understanding at once, coordinated so smoothly that it feels like a single act. The mind also reaches beyond the skull: it is shaped by the body, by relationships and by what we learn and love.',
  funcs:['Integrating perception, memory, emotion and thought','Understanding meaning, not just signals','Reasoning, imagining and choosing','Knowing ourselves and relating to others'],
  damage:'Because the mind belongs to the whole person, its health depends on sleep, exercise, food, relationships, purpose and rest, not only on the brain itself.',
  fact:'Expert chess players can glance at a board from a real game for five seconds and recall most of the pieces, because they see meaningful patterns rather than single pieces. With pieces placed at random, their advantage largely disappears.',
  view:{az:20,el:16}, zoom:1},
 {id:'cs_predict',kind:'mind',mode:'mind',lv:'mindw',group:'How the mind works: key principles',name:'The Predicting Brain',short:'The predicting brain',color:'#4895ef',
  where:'Across the cortex, with feedback from higher to lower areas, and the cerebellum and dopamine system',
  summary:'The brain does not simply wait for information. It constantly predicts what will happen next and compares the prediction with what arrives. When they match, little needs to change; when they do not, a “prediction error” grabs attention and updates the brain’s model of the world. Much of what we perceive is the brain’s best guess, checked against the senses.',
  funcs:['Anticipating sights, sounds and movements','Noticing surprises quickly','Learning from the gap between what was expected and what happened','Filling in missing information'],
  damage:'Some researchers think that hallucinations and delusions may partly reflect predictions that are given too much weight, and that some features of autism may reflect predictions given too little. These ideas are still being tested.',
  fact:'You cannot tickle yourself. Your cerebellum predicts the touch from your own movement and dampens the feeling. A 1999 study showed that adding a small delay between a person’s movement and the touch made it feel more ticklish.',
  view:{az:115,el:14}, zoom:0.95},
 {id:'cs_learn',kind:'mind',mode:'mind',lv:'mindw',group:'How the mind works: key principles',name:'Learning and Plasticity',short:'Learning and plasticity',color:'#06d6a0',
  where:'Synapses throughout the brain, especially in the hippocampus, cortex, basal ganglia and cerebellum',
  summary:'The brain changes with experience. When neurons are active together, the connections between them strengthen; unused connections weaken. This plasticity is how we learn facts, skills and habits. It is strongest in childhood, but it continues throughout life.',
  funcs:['Strengthening connections that are used together','Weakening or pruning unused connections','Building new skills with practice','Recovering after injury by rerouting functions'],
  damage:'After a stroke, rehabilitation helps healthy areas take over lost functions. Plasticity can also work against us, as when pain pathways become oversensitive or harmful habits become ingrained.',
  fact:'London taxi drivers, who must memorize thousands of streets, were found in a 2000 study to have a larger rear part of the hippocampus than other people, and the longer they had driven, the larger it tended to be.',
  view:{az:50,el:14}, zoom:0.95},
 {id:'cs_auto',kind:'mind',mode:'mind',lv:'mindw',group:'How the mind works: key principles',name:'Many Tasks at Once: Habits and Automatic Processing',short:'Habits and automatic processing',color:'#ffd166',
  where:'The basal ganglia, the cerebellum and specialized areas of the cortex, working in parallel',
  summary:'Most of the brain’s work happens automatically and in parallel, without our noticing. Practiced skills move from slow, effortful control by the prefrontal cortex to fast, automatic routines in the basal ganglia and cerebellum. This frees the conscious mind for new problems.',
  funcs:['Running practiced skills automatically','Handling many streams of information at once','Forming habits from repeated actions','Freeing attention for what is new or important'],
  damage:'Damage to the basal ganglia can disrupt habits and the smooth starting of actions. Overly rigid habits are part of obsessive-compulsive disorder and of addiction.',
  fact:'When you first learn to drive, every action takes effort. After practice, you can drive a familiar route while talking, and sometimes arrive without remembering the trip.',
  view:{az:30,el:10}, at:[0,-0.08,0], zoom:0.95},
 {id:'cs_feel',kind:'mind',mode:'mind',lv:'mindw',group:'How the mind works: key principles',name:'Reason and Emotion Together',short:'Reason and emotion',color:'#ef476f',
  where:'The amygdala, the insula, and the ventromedial prefrontal cortex just above the eyes',
  summary:'Emotion and reason are not opposites in the brain; they work together. The amygdala flags what may matter, especially threats. The insula reports how the body feels. The ventromedial prefrontal cortex combines these signals with goals and values, so that choices carry a sense of what is good or bad for us. The prefrontal cortex can also calm strong emotions.',
  funcs:['Flagging what matters, especially danger','Turning body feelings into emotions','Giving choices a sense of value','Calming and guiding strong feelings'],
  damage:'People with damage to the ventromedial prefrontal cortex can keep their intelligence and knowledge, yet make poor decisions in real life, because their choices are no longer guided by feelings about likely outcomes.',
  fact:'In the 1990s, Antonio Damasio described a patient, “Elliot”, who after surgery for a brain tumor could discuss options intelligently but could spend a long time choosing even where to eat, and whose life decisions went badly.',
  view:{az:70,el:6}, at:[0,-0.08,0.1], zoom:0.9},
 {id:'cs_emerge',kind:'mind',mode:'mind',lv:'mindw',group:'How the mind works: the big question',name:'Does the Mind Emerge from the Brain?',short:'Does the mind emerge?',color:'#90e0ef',
  where:'A question about the whole person',
  summary:'Scientists often say that the mind emerges from the brain: the whole has abilities that the parts lack, the way a melody is more than separate notes, or a sentence means more than its letters. No neuron understands a joke, yet a person does. Emergence describes how levels build on each other. Whether it fully explains thought, meaning and the self is a deeper question, and here science meets philosophy and faith.',
  funcs:['Explaining how levels build on each other','Showing why no single part “has” the mind','Leading to deeper questions about meaning, reason and the soul'],
  hDamage:'Different answers',
  damage:'Scientists and philosophers hold different views. Some think the mind is entirely produced by the brain. Others think emergence describes how the mind works through the brain but does not explain inner experience, meaning or free choice. Christians see the brain as God’s wonderfully ordered design, and the mind as belonging to the whole person, body and soul, made in God’s image.',
  fact:'In his 1947 book Miracles, C. S. Lewis argued that if our thoughts were only the result of physical causes, we would have no reason to trust them, including the thought that they are only physical. Philosophers still debate this “argument from reason”.',
  view:{az:20,el:22}, zoom:1},
 {id:'sl_night',kind:'sleep',mode:'sleep',lv:'cycle',group:'A night of sleep',name:'A Night of Sleep',short:'A night of sleep',color:'#7c8cff',
  where:'The whole brain, over about eight hours',
  summary:'Sleep is not the brain switching off. Through the night the brain moves through repeating cycles of about 90 minutes, each passing through light sleep, deep sleep (mostly early in the night) and REM (dreaming) sleep. Each stage has its own brain waves and its own work: restoring the body, clearing waste, and filing away the day’s memories. Press play to watch a typical night.',
  funcs:['Restoring energy and repairing the body','Helping to clear waste that builds up in the brain while awake','Strengthening and organizing memories','Balancing emotions and preparing the brain for the next day','Supporting the immune system and healthy growth'],
  damage:'Missing sleep quickly harms attention, mood, memory and judgment. Long-term short sleep is linked to higher risks of obesity, diabetes, heart disease, depression and dementia. Sleep disorders such as sleep apnea, insomnia and narcolepsy are common and treatable, so long-lasting sleep problems are worth discussing with a doctor.',
  fact:'After about 17 to 19 hours without sleep, people perform on some tests about as poorly as someone with a blood alcohol level of 0.05 percent.',
  view:{az:20,el:14}, zoom:1},
 {id:'sl_wake',kind:'sleep',mode:'sleep',lv:'cycle',stage:'W',group:'A night of sleep: stages',name:'Awake and Drowsy',short:'Awake',color:'#ffd166',
  where:'Before sleep, and brief awakenings during the night',
  summary:'When you are awake and alert, the cortex buzzes with fast, small brain waves (beta). As you close your eyes and relax, a slower, regular alpha rhythm of 8 to 12 waves a second appears over the back of the head. This is the doorway to sleep.',
  funcs:['Alert thinking and attention (beta waves)','Relaxed rest with the eyes closed (alpha waves)','Brief awakenings during the night, usually forgotten by morning'],
  damage:'Trouble falling asleep, or waking often and lying awake, is insomnia. Long-term insomnia is best treated with a structured talking therapy called CBT-I, which works better than sleeping pills over the long run.',
  fact:'Most people wake briefly several times a night, often at the end of a REM period, but fall back asleep too fast to remember it.'},
 {id:'sl_n1',kind:'sleep',mode:'sleep',lv:'cycle',stage:'N1',group:'A night of sleep: stages',name:'Stage N1: Falling Asleep',short:'N1: light sleep',color:'#9be7a5',
  where:'The first few minutes of sleep, and between cycles',
  summary:'N1 is the lightest sleep, the drift between waking and sleeping. The alpha rhythm fades into slower theta waves of 4 to 7 per second, the eyes roll slowly, and muscles begin to relax. It usually lasts only a few minutes, and it is easy to wake from.',
  funcs:['Bridging wakefulness and deeper sleep','Slowing brain waves, breathing and heart rate','Loosening the hold of attention on the outside world'],
  damage:'People with sleep deprivation slip into N1 without meaning to, sometimes for just a few seconds. These microsleeps are dangerous when driving.',
  fact:'The sudden jolt that sometimes wakes you as you drift off is called a hypnic jerk. It is harmless and very common.'},
 {id:'sl_n2',kind:'sleep',mode:'sleep',lv:'cycle',stage:'N2',group:'A night of sleep: stages',name:'Stage N2: Light Sleep',short:'N2: spindles',color:'#4cc9f0',
  where:'About half of the night',
  summary:'N2 takes up about half of the night. Brain waves are mostly theta, interrupted by two signatures: sleep spindles, brief bursts of 11 to 16 waves a second made by the thalamus, and K-complexes, single large waves. Body temperature drops and heart rate slows.',
  funcs:['Sleep spindles help store new memories and skills','The thalamus filters out sounds and sensations so you stay asleep','K-complexes respond to sounds without waking you','Preparing the brain for deep sleep'],
  damage:'People whose brains make fewer spindles tend to be woken more easily by noise. Spindles also decline with age and in some conditions such as schizophrenia.',
  fact:'The number of spindles a person makes during a nap predicts how much their memory for newly learned facts improves.'},
 {id:'sl_n3',kind:'sleep',mode:'sleep',lv:'cycle',stage:'N3',group:'A night of sleep: stages',name:'Stage N3: Deep Sleep',short:'N3: deep sleep',color:'#4361ee',
  where:'Mostly in the first third of the night',
  summary:'N3 is deep, slow-wave sleep. Huge, slow delta waves, 0.5 to 2 per second, sweep across the cortex as millions of neurons fire and rest together. Brain energy use drops, growth hormone is released, and the hippocampus replays the day’s events to the cortex. It is the hardest stage to wake from.',
  funcs:['Restoring the brain and body; the biggest pulse of growth hormone comes now','Moving new memories from the hippocampus into the cortex','Likely helping to clear waste from the brain','Strengthening the immune system'],
  damage:'Deep sleep decreases with age. Alcohol may deepen sleep early in the night, but it suppresses REM in the first half of the night and breaks up sleep in the second half. Sleepwalking and night terrors arise from N3, usually in the first part of the night. Too little deep sleep is linked to poorer memory and, over years, to a higher risk of dementia.',
  fact:'Slow waves usually begin in the frontal lobes and travel toward the back of the brain, like waves rolling across a lake.'},
 {id:'sl_rem',kind:'sleep',mode:'sleep',lv:'cycle',stage:'REM',group:'A night of sleep: stages',name:'REM Sleep: Dreaming',short:'REM: dreaming',color:'#ef476f',
  where:'Every 90 minutes or so, longer toward morning',
  summary:'In REM (rapid eye movement) sleep the brain is almost as active as when awake, and most vivid dreams happen. The eyes dart back and forth while nearly every other muscle is switched off, so the body does not act out dreams. Visual and emotional areas are busy, while the prefrontal cortex, which handles logic, is quieter, which may be why dreams feel strange.',
  funcs:['Vivid dreaming','Processing emotions, and possibly softening painful memories','Linking ideas together, which may aid creativity and problem solving','Brain development: newborns spend about half their sleep in REM'],
  damage:'In REM sleep behavior disorder, the muscle paralysis fails and people act out their dreams, sometimes violently. It can be an early sign of Parkinson’s disease. In narcolepsy, REM paralysis can intrude into waking life.',
  fact:'REM sleep was discovered in 1953 by Eugene Aserinsky and Nathaniel Kleitman, who noticed sleepers’ eyes darting under their eyelids.'},

 {id:'sl_switch',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits',name:'The Sleep–Wake Switch',short:'Sleep–wake switch',color:'#b388ff',
  where:'The hypothalamus, brainstem and thalamus',
  summary:'Sleep is controlled by a small set of circuits deep in the brain. Two forces decide when you sleep: sleep pressure, which builds the longer you are awake, and the body clock, which follows the day–night cycle. They act on a switch between wake-promoting and sleep-promoting neurons that inhibit each other, so the brain flips cleanly from one state to the other. Use the Day and Night buttons to flip it.',
  funcs:['Keeping you awake and alert during the day','Switching the brain into sleep at night','Timing sleep with the body clock','Switching between NREM and REM sleep through the night'],
  damage:'Damage to these circuits, from strokes, tumors or illness, can cause severe insomnia or excessive sleepiness. Around the time of the 1918 flu pandemic, an epidemic brain infection called encephalitis lethargica damaged them and left many people unable to stay awake.',
  fact:'Neurologist Constantin von Economo studied that epidemic and correctly predicted, around 1930, that the front of the hypothalamus promotes sleep and the back promotes waking.',
  view:{az:20,el:10}, at:[0,-0.08,-0.05], zoom:1},
 {id:'sl_scn',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: the body clock',name:'Suprachiasmatic Nucleus (Body Clock)',short:'Body clock (SCN)',color:'#ffb703',
  where:'A tiny pair of nuclei in the hypothalamus, just above the optic chiasm',
  summary:'The suprachiasmatic nucleus (SCN) is the body’s master clock: tens of thousands of neurons that keep a rhythm of roughly 24 hours even in constant darkness. Each morning, light reaching special cells in the eyes resets it, keeping your body’s rhythms in step with the sun.',
  funcs:['Keeping a daily rhythm of about 24 hours','Being reset by morning light through the eyes','Timing sleep, hormone release, body temperature and digestion','Driving melatonin release at night through the pineal gland'],
  damage:'Damage to the SCN scatters sleep across the day and night. Jet lag and shift work put the clock out of step with the day, causing poor sleep, poor focus and digestive problems.',
  fact:'The clock is driven by genes that switch each other on and off in a loop lasting about a day. The scientists who uncovered this gene loop (in fruit flies), Jeffrey Hall, Michael Rosbash and Michael Young, won the Nobel Prize in 2017.',
  view:{az:40,el:-10}, at:[0,-0.2,0.25], zoom:0.45},
 {id:'sl_pineal',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: the body clock',name:'Pineal Gland and Melatonin',short:'Pineal gland',color:'#c77dff',
  where:'A small gland at the back of the third ventricle',
  summary:'The pineal gland releases the hormone melatonin when it is dark. Melatonin signals “night” to the whole body. It is controlled by the SCN through a long route that runs down into the spinal cord and back up through a nerve cluster in the neck. Bright light, especially blue light, switches it off.',
  funcs:['Releasing melatonin in darkness','Telling the body it is night','Helping to time sleep with the body clock'],
  damage:'Bright screens in the evening delay melatonin and can push sleep later. Melatonin naturally declines with age. As a supplement it helps shift the body clock, as in jet lag, more than it acts as a sleeping pill.',
  fact:'The pineal gland is about the size of a grain of rice and gets its name from its pine-cone shape.',
  view:{az:-50,el:15}, at:[0,0,-0.2], zoom:0.45},
 {id:'sl_vlpo',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: the switch',name:'VLPO: the Sleep Switch',short:'Sleep switch (VLPO)',color:'#9d4edd',
  where:'The ventrolateral preoptic nucleus, at the front of the hypothalamus',
  summary:'The ventrolateral preoptic nucleus (VLPO) contains sleep-promoting neurons. At night they release the calming messengers GABA and galanin onto the brain’s arousal centers, switching them off. The arousal centers in turn quiet the VLPO during the day. This mutual inhibition acts like a flip-flop switch, so you are either asleep or awake, rarely in between.',
  funcs:['Turning off the arousal system at sleep onset','Keeping sleep stable through the night','Responding to sleep pressure (adenosine) and body-clock signals'],
  damage:'Damage to the VLPO in animals causes severe, lasting insomnia. Its neurons are lost with aging, which may be one reason sleep becomes lighter and more broken in older adults.',
  fact:'Clifford Saper and colleagues described the flip-flop switch model in 2001, explaining why we fall asleep fairly suddenly rather than gradually.',
  view:{az:40,el:5}, at:[0,-0.15,0.22], zoom:0.45},
 {id:'sl_orexin',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: the switch',name:'Orexin Neurons',short:'Orexin neurons',color:'#06d6a0',
  where:'The lateral hypothalamus',
  summary:'About 70,000 neurons in the lateral hypothalamus make orexin (also called hypocretin). They reinforce the arousal system during the day, like a finger holding the switch in the wake position, so wakefulness stays steady. They are more active when you are hungry or motivated.',
  funcs:['Stabilizing wakefulness','Preventing sudden slips into sleep or REM','Linking alertness with hunger and motivation'],
  damage:'Loss of orexin neurons causes narcolepsy type 1: overwhelming daytime sleepiness and cataplexy, sudden muscle weakness triggered by laughter or surprise, when REM paralysis intrudes into waking life.',
  fact:'Orexin was discovered in 1998 by two separate teams, one of which named it hypocretin, so it has two names.',
  view:{az:40,el:5}, at:[0.05,-0.1,0.15], zoom:0.45},
 {id:'sl_arousal',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: the switch',name:'Ascending Arousal System',short:'Arousal system',color:'#ff9f1c',
  where:'Clusters in the brainstem, hypothalamus and basal forebrain, projecting to the cortex',
  summary:'Waking is kept up by an ascending arousal system: clusters of neurons in the brainstem and hypothalamus that send fibers up to the thalamus and cortex. Each uses a different messenger: noradrenaline (locus coeruleus), serotonin (raphe nuclei), histamine (tuberomammillary nucleus), dopamine, and acetylcholine (brainstem and basal forebrain).',
  funcs:['Keeping the cortex awake and alert','Opening the thalamus to pass sensory signals through','Shutting down at sleep onset, when the VLPO turns it off'],
  damage:'Damage to the upper brainstem part of this system can cause coma even when the cortex is intact. Medicines that block its messengers cause drowsiness, which is why older antihistamines make people sleepy.',
  fact:'The locus coeruleus, the brain’s main source of noradrenaline, is a blue-tinged cluster of only about 20,000 neurons on each side, yet its fibers reach almost the entire brain.',
  view:{az:30,el:5}, at:[0,-0.2,0], zoom:0.7},
 {id:'sl_remsw',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: the switch',name:'REM Switch and Muscle Paralysis',short:'REM switch',color:'#ef476f',
  where:'The pons, with a pathway down to the spinal cord',
  summary:'REM sleep is switched on by neurons in the pons, especially the sublaterodorsal nucleus. They activate the cortex through the thalamus and, at the same time, send signals down to the medulla and spinal cord that switch off the motor neurons. This leaves you paralyzed during dreams, apart from the eyes and the breathing muscles.',
  funcs:['Starting and ending REM periods','Activating the cortex for dreaming','Paralyzing the body so dreams are not acted out'],
  damage:'When the paralysis pathway is damaged, people act out their dreams (REM sleep behavior disorder). When REM paralysis lingers on waking, people experience sleep paralysis: awake but briefly unable to move.',
  fact:'Sleep paralysis is harmless, though frightening. Roughly 1 in 10 people experience it at least once, more often students and people short of sleep.',
  view:{az:30,el:5}, at:[0,-0.45,-0.1], zoom:0.6},
 {id:'sl_thal',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: inside sleep',name:'Thalamus: Spindles and the Sensory Gate',short:'Thalamus gate',color:'#4cc9f0',
  where:'The thalamus, the relay at the center of the brain',
  summary:'During NREM sleep, the thalamus closes its gate: it stops passing most sounds and sensations to the cortex, so you stay asleep. A thin shell around it, the thalamic reticular nucleus, generates sleep spindles that ripple out over the cortex. In REM sleep the thalamus becomes active again, but it mostly carries the brain’s own dream activity rather than outside sensations.',
  funcs:['Filtering out sensations so sleep is not disturbed','Producing sleep spindles in stage N2','Coordinating slow waves with the cortex in deep sleep'],
  damage:'Strokes in the thalamus can cause excessive sleepiness or broken sleep. In fatal familial insomnia, a rare inherited prion disease, the thalamus degenerates and sleep is lost almost completely.',
  fact:'You can sleep through traffic yet wake to your own name, because the brain still checks some sounds for meaning while filtering others out.',
  view:{az:30,el:15}, at:[0,0.1,-0.05], zoom:0.5},
 {id:'sl_adeno',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: inside sleep',name:'Adenosine: Sleep Pressure',short:'Sleep pressure',color:'#f4a261',
  where:'Throughout the brain, especially the basal forebrain',
  summary:'As neurons use energy during the day, a by-product called adenosine builds up. The longer you are awake, the more adenosine there is, and the sleepier you feel. Adenosine quiets the arousal system and helps switch on the VLPO. Sleep clears it, so you wake refreshed.',
  funcs:['Measuring how long you have been awake','Building sleepiness through the day','Being cleared during sleep, especially deep sleep'],
  damage:'After a short night, adenosine is not fully cleared, so sleepiness builds faster the next day. Sleep debt adds up and cannot be fully repaid by a single long sleep.',
  fact:'Caffeine works by blocking adenosine receptors, hiding sleepiness rather than removing it. Its effects last for hours: about half of the caffeine is still in the body five hours later.',
  view:{az:30,el:15}, at:[0,0.05,0.15], zoom:0.75},
 {id:'sl_glymph',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: inside sleep',name:'The Overnight Clean-Up (Glymphatic System)',short:'Clean-up system',color:'#5aa9e6',
  where:'Fluid spaces around blood vessels throughout the brain',
  summary:'Research in mice suggests that during deep sleep, cerebrospinal fluid flows more freely into the brain along the spaces around arteries, washes through the tissue, and drains out along the veins, carrying away waste. Studies in mice found that the space between brain cells widens by about 60 percent during sleep, speeding the removal of proteins such as amyloid.',
  funcs:['Washing waste products out of brain tissue','Clearing proteins linked to Alzheimer’s disease, such as amyloid','Thought to work best during deep, slow-wave sleep'],
  damage:'One night without sleep has been shown to slightly raise amyloid levels in the human brain. Long-term poor sleep may contribute to dementia, though how much is still being studied.',
  fact:'The name combines “glia” and “lymphatic,” because glial cells called astrocytes help control the flow. Much of the evidence comes from mice, and scientists are still working out the details in humans.',
  view:{az:30,el:20}, zoom:0.95},
 {id:'sl_memory',kind:'sleep',mode:'sleep',lv:'circuits',group:'Sleep circuits: inside sleep',name:'Memory Replay',short:'Memory replay',color:'#ff6f91',
  where:'The hippocampus and the cortex',
  summary:'During deep sleep, the hippocampus replays the day’s experiences in fast bursts called sharp-wave ripples. These bursts are timed with spindles and slow waves, so the replayed memories are passed to the cortex for long-term storage. REM sleep then seems to help link new memories with old ones and may soften their emotional sting.',
  funcs:['Replaying new memories in fast-forward','Transferring memories from the hippocampus to the cortex','Strengthening skills practiced during the day','Integrating new learning with what you already know'],
  damage:'Losing sleep after learning weakens memory for what was learned, and losing sleep before learning makes it harder to take in new information. In one study, people who had stayed up all night remembered about 20 percent less of new material than people who had slept.',
  fact:'In rats, neurons that fired in a particular order while running a maze fire again in the same order during sleep, but many times faster.',
  view:{az:15,el:15}, at:[0.2,0,-0.1], zoom:0.65}
];
var PERIPH=['n_cauda','n_spinal','n_cranial','n_vagus','n_phrenic','n_sympathetic','n_enteric','n_intercostal','n_brachial','n_axillary','n_musculo','n_median','n_ulnar','n_radial','n_lumbar','n_sacral','n_obturator','n_femoral','n_sciatic','n_tibial','n_fibular'];
var SECTION_MEMBERS={sec_cns:['n_brain','n_cord','n_dura','n_arachnoid','n_pia'],sec_pns:PERIPH,
  sec_sensory:PERIPH.filter(function(n){ return n!=='n_sympathetic'; }),sec_motor:PERIPH,
  sec_autonomic:['n_sympathetic','n_vagus','n_enteric'],sec_somatic:PERIPH.filter(function(n){ return n!=='n_sympathetic' && n!=='n_vagus' && n!=='n_enteric'; }),
  sec_sympathetic:['n_sympathetic'],sec_parasympathetic:['n_vagus']};
var SECTION_OF={n_brain:'sec_cns',n_cord:'sec_cns',n_dura:'sec_cns',n_arachnoid:'sec_cns',n_pia:'sec_cns',n_enteric:'sec_autonomic',n_spinal:'sec_pns',n_sympathetic:'sec_sympathetic',n_vagus:'sec_parasympathetic'};
PERIPH.forEach(function(n){ if(!SECTION_OF[n]) SECTION_OF[n]='sec_somatic'; });
REGIONS.forEach(function(r){ if(r.kind==='cnerve') r.badge=r.type?'Cranial nerve '+r.num+' · '+r.type:'Cranial nerves I to XII'; });
var R: Record<string, any> = {}, CORTEX_IDS = ['prefrontal','premotor','motor','sensory','parietal','occipital','temporal','auditory','broca','wernicke'], CIDX = {};
REGIONS.forEach(function(r){ R[r.id]=r; r.meshes=[]; });
CORTEX_IDS.forEach(function(id,i){ CIDX[id]=i; });
var ORDER = REGIONS.map(function(r){ return r.id; });

/* ------------------------------------------------------------- helpers */
function clamp(x,a,b){ return Math.max(a,Math.min(b,x)); }
function smooth(a,b,x){ var t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); }
function wrap(a){ a=(a+Math.PI)%(2*Math.PI); if(a<0)a+=2*Math.PI; return a-Math.PI; }
function hexArr(hex){ var c=new THREE.Color(hex); return [c.r,c.g,c.b]; }

/* --------------------------------------------------------------- three */
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
// Don't stop to ask the graphics driver for an error report after compiling each shader: asking makes it finish
// every shader before starting the next, instead of compiling them side by side. The app's shaders are fixed and
// tested, and three.js recommends this setting for finished apps. It makes opening a mode much quicker.
renderer.debug.checkShaderErrors=false;
var pixelRatio=Math.min(window.devicePixelRatio||1,1.5);
renderer.setPixelRatio(pixelRatio);
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(40,1,0.1,60);
scene.add(camera);
scene.add(new THREE.HemisphereLight(0xffffff,0x3b4a70,0.8));
var key=new THREE.DirectionalLight(0xffffff,0.85); key.position.set(2,3,4); camera.add(key);
var fill=new THREE.DirectionalLight(0xbcd0ff,0.35); fill.position.set(-3,-1,2); camera.add(fill);

var brain=new THREE.Group(); scene.add(brain);
var CENTER=new THREE.Vector3(0,-0.05,-0.02), BRAIN_C=CENTER.clone(), BODY_C=new THREE.Vector3(0,0,0), CENTER_T=CENTER.clone();

/* ---- cortex: classify surface by direction (u=front/back, v=up/down) */
function classify(u,v,xx,side){
  var vs=-0.12-0.15*u, uc=0.07-0.15*v, lateral=xx>0.3;
  if(side>0 && lateral && u>-0.52 && u<-0.2 && v>vs-0.12 && v<vs+0.18) return 'wernicke';
  if(v<vs && u<0.72 && u>-0.7){
    if(xx>0.1 && u>-0.3 && u<0.4 && v>vs-0.2) return 'auditory';
    return 'temporal';
  }
  if(u<-0.55) return 'occipital';
  if(side>0 && lateral && u>0.35 && u<0.62 && v>vs+0.03 && v<vs+0.27) return 'broca';
  if(u>=uc+0.15) return u>=0.5?'prefrontal':'premotor';
  if(u>=uc) return 'motor';
  if(u>=uc-0.15) return 'sensory';
  return 'parietal';
}

/* ---- surface detail helpers */
// smooth 3D gradient noise (Perlin); the lines where it crosses zero wander like the grooves of a real brain
var NOISE=(function(){
  var perm=new Uint8Array(512), g=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
  var seed=1234567; function rnd(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
  var p=[]; for(var i=0;i<256;i++) p.push(i); for(i=255;i>0;i--){ var j=Math.floor(rnd()*(i+1)), t=p[i]; p[i]=p[j]; p[j]=t; } for(i=0;i<512;i++) perm[i]=p[i&255];
  function fade(t){ return t*t*t*(t*(t*6-15)+10); }
  function dot(h,x,y,z){ var q=g[h%12]; return q[0]*x+q[1]*y+q[2]*z; }
  return function(x,y,z){
    var X=Math.floor(x), Y=Math.floor(y), Z=Math.floor(z); x-=X; y-=Y; z-=Z; X&=255; Y&=255; Z&=255;
    var u=fade(x), v=fade(y), w=fade(z), A=perm[X]+Y, AA=perm[A]+Z, AB=perm[A+1]+Z, B=perm[X+1]+Y, BA=perm[B]+Z, BB=perm[B+1]+Z;
    function l(a,b,t){ return a+(b-a)*t; }
    return l(l(l(dot(perm[AA],x,y,z),dot(perm[BA],x-1,y,z),u),l(dot(perm[AB],x,y-1,z),dot(perm[BB],x-1,y-1,z),u),v),
             l(l(dot(perm[AA+1],x,y,z-1),dot(perm[BA+1],x-1,y,z-1),u),l(dot(perm[AB+1],x,y-1,z-1),dot(perm[BB+1],x-1,y-1,z-1),u),v),w);
  };
})();
// a material whose colour is darkened by a per-vertex 'ao' value, so the floors of grooves fall into shadow
function aoShade(mat){
  mat.onBeforeCompile=function(sh){
    sh.vertexShader=sh.vertexShader.replace('void main() {','attribute float ao;\nvarying float vAo;\nvoid main() {\n\tvAo=ao;');
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','varying float vAo;\nvoid main() {').replace('#include <color_fragment>','#include <color_fragment>\n\tdiffuseColor.rgb*=vAo;');
  };
  mat.customProgramCacheKey=function(){ return 'ao'; };
  return mat;
}
// a slightly glossy, moist tissue finish
var cortexMat=aoShade(new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:0.5,metalness:0,clearcoat:0.35,clearcoatRoughness:0.38,transparent:true}));
var cortexMeshes=[];

// Drawing a shape with shared corners. The app's own code works on each brain half as separate triangles (three
// points per triangle, so a triangle's lobe, colour and tap are simple to look up), but the graphics chip only needs
// each point once: sharing corners cuts the points it processes from about 224,000 to 38,000 per half. So while
// the scene is being drawn, `mesh.geometry` is the light shared-corner copy; the rest of the time it is the full
// version. Colours written to the full version are copied over whenever they change (`needsUpdate = true`).
var drawing=0;
(function(){ var plain=renderer.render;
  renderer.render=function(sc,cam){ drawing++; try{ plain.call(this,sc,cam); } finally{ drawing--; } }; })();
function drawShared(mesh,light){
  var full=mesh.geometry, idx=light.index.array, fc=full.attributes.color, lc=light.attributes.color;
  mesh.userData.light=light;
  Object.defineProperty(mesh,'geometry',{configurable:true,
    get:function(){ return drawing?light:full; },
    set:function(g){ full=g; }});  // the tap search briefly swaps in its own copy
  if(!fc || !lc) return;
  Object.defineProperty(fc,'needsUpdate',{configurable:true,set:function(v){ if(!v) return;
    var a=fc.array, b=lc.array;  // each triangle corner -> its shared point (corners of one point carry one colour)
    for(var q=0;q<idx.length;q++){ var s=q*3, d=idx[q]*3; b[d]=a[s]; b[d+1]=a[s+1]; b[d+2]=a[s+2]; }
    lc.needsUpdate=true; }});
}
function buildHemisphere(side){
  var g=new THREE.SphereGeometry(1,224,168);
  var pos=g.attributes.position, n=pos.count, dirs=new Float32Array(n*3), aoA=new Float32Array(n);
  var off=side>0?[0,0,0]:[17.3,4.1,9.7]; // each half gets its own pattern of folds, as in a real brain
  var cx=0.34, cy=0.15, rx=0.5, ry=0.62, rz=1.05, ph=side>0?0:1.7;
  for(var i=0;i<n;i++){
    var dx=pos.getX(i), dy=pos.getY(i), dz=pos.getZ(i);
    dirs[i*3]=dx; dirs[i*3+1]=dy; dirs[i*3+2]=dz;
    var u=dz, v=dy, lat=Math.max(0,dx), r=1;
    r += 0.09*lat*Math.exp(-Math.pow((u-0.05)/0.42,2)-Math.pow((v+0.5)/0.28,2));
    var vs=-0.12-0.15*u;
    var w=smooth(-0.5,-0.2,u)*(1-smooth(0.55,0.85,u));
    var gS=Math.exp(-Math.pow((v-vs)/0.075,2))*w*lat; // the lateral (Sylvian) fissure
    r -= 0.065*gS;
    var uc=0.07-0.15*v;
    var gC=Math.exp(-Math.pow((u-uc)/0.06,2))*smooth(-0.2,0.1,v)*Math.min(1,0.35+lat); // the central sulcus
    r -= 0.05*gC;
    var taper=1-0.14*Math.pow(Math.max(0,u),2)-0.08*Math.pow(Math.max(0,-u),2);
    var lx=rx*dx*r*taper, ly=ry*dy*r, lz=rz*dz*r;
    if(ly<0) ly*=0.72;
    // gyri and sulci: deep grooves along the wandering zero lines of two noise fields, with rounded ridges between
    // stretched front to back, as most gyri of the frontal and temporal lobes run lengthwise
    var n1=NOISE(lx*3.9+off[0],ly*4.2+off[1],lz*2.3+off[2]), n2=NOISE(lx*7.8+off[1]+3.3,ly*8.2+off[2]+1.7,lz*5.2+off[0]+5.1);
    var g1=Math.exp(-Math.pow(n1/0.105,2)), g2=Math.exp(-Math.pow(n2/0.12,2))*0.55; // wide enough for the grid to draw cleanly
    var calm=1-0.85*Math.max(gS,gC); // folds give way to the two big landmark grooves
    var wr=1.026-(0.042*g1+0.02*g2)*calm+0.006*(1-Math.max(g1,g2));
    lx*=wr; ly*=wr; lz*=wr;
    aoA[i]=1-0.5*Math.min(1,(0.95*g1+0.55*g2)*calm+0.9*gS+0.75*gC);
    var xr=cx+lx; if(xr<0.03) xr=0.03;
    pos.setXYZ(i,side*xr,cy+ly,lz);
  }
  // smooth away the small zigzags the sphere's grid leaves on steep groove walls; each round first smooths, then
  // pushes back out by a little more, so the brain keeps its size (Taubin smoothing). The grid wraps around in longitude.
  (function(){ var WS=224, HS=168, cols=WS+1, P=(pos.array as Float32Array), tmp=new Float32Array(P.length);
    function pass(lam){ tmp.set(P);
      for(var r=1;r<HS;r++) for(var c=0;c<=WS;c++){ var cl=c===0?WS-1:c-1, cr=c===WS?1:c+1, i=r*cols+c, nb=[r*cols+cl,r*cols+cr,(r-1)*cols+c,(r+1)*cols+c];
        for(var d=0;d<3;d++){ var m=(tmp[nb[0]*3+d]+tmp[nb[1]*3+d]+tmp[nb[2]*3+d]+tmp[nb[3]*3+d])/4; P[i*3+d]=tmp[i*3+d]+lam*(m-tmp[i*3+d]); } }
      for(var r2=1;r2<HS;r2++){ var i0=r2*cols, i1=r2*cols+WS; for(var d2=0;d2<3;d2++) P[i1*3+d2]=P[i0*3+d2]; } } // keep the seam closed
    for(var it=0;it<10;it++){ pass(0.5); pass(-0.53); }
    // soften the groove shading the same way, so the darker floors follow the grooves without steps
    var A2=new Float32Array(aoA.length); for(var ia=0;ia<4;ia++){ A2.set(aoA);
      for(var r3=1;r3<HS;r3++) for(var c3=0;c3<=WS;c3++){ var l3=c3===0?WS-1:c3-1, rt=c3===WS?1:c3+1, j3=r3*cols+c3;
        aoA[j3]=0.4*A2[j3]+0.15*(A2[r3*cols+l3]+A2[r3*cols+rt]+A2[(r3-1)*cols+c3]+A2[(r3+1)*cols+c3]); } }
    for(var q=0;q<n;q++){ if(side*P[q*3]<0.03) P[q*3]=side*0.03; } })(); // the flat inner wall stays where it was
  // lobe colours that blend over a narrow band, so the boundaries are smooth lines rather than steps along the grid
  var regI=new Uint8Array(n), reg1=new Uint8Array(n), reg2=new Uint8Array(n), regW=new Float32Array(n);
  for(var ri=0;ri<n;ri++) regI[ri]=CIDX[classify(dirs[ri*3+2],dirs[ri*3+1],dirs[ri*3],side)];
  (function(){ var WS=224, HS=168, cols=WS+1, RAD=3, cnt=new Float32Array(CORTEX_IDS.length);
    for(var r=0;r<=HS;r++) for(var c=0;c<=WS;c++){ cnt.fill(0);
      for(var dr=-RAD;dr<=RAD;dr++){ var rr=r+dr; if(rr<0 || rr>HS) continue; for(var dc=-RAD;dc<=RAD;dc++){ var cc=((c+dc)%WS+WS)%WS; var wgt=1/(1+dr*dr+dc*dc); cnt[regI[rr*cols+cc]]+=wgt; } }
      var b1=0,b2=-1; for(var q=1;q<cnt.length;q++){ if(cnt[q]>cnt[b1]){ b2=b1; b1=q; } else if(b2<0 || cnt[q]>cnt[b2]) b2=q; }
      var i=r*cols+c, w2=b2>=0?cnt[b2]/(cnt[b1]+cnt[b2]):0; w2=0.5*smooth(0.6,1,w2/0.5); /* a narrow blend right at the boundary */ reg1[i]=b1; reg2[i]=b2<0?b1:b2; regW[i]=w2>0.01?w2:0; } })();
  if(side<0){ var a=g.index.array as Uint16Array; for(var k=0;k<a.length;k+=3){ var t=a[k+1]; a[k+1]=a[k+2]; a[k+2]=t; } }
  var IA=g.index.array;
  g.setAttribute('dir',new THREE.BufferAttribute(dirs,3)); g.setAttribute('ao',new THREE.BufferAttribute(aoA,1));
  g.computeVertexNormals();
  var ng=g.toNonIndexed(); // the full version: three points per triangle; g stays as the light copy that is drawn
  var dir=ng.attributes.dir, nF=dir.count/3, faceReg=new Uint8Array(nF);
  for(var f2=0;f2<nF;f2++){
    var b=f2*3;
    var xx=(dir.getX(b)+dir.getX(b+1)+dir.getX(b+2))/3, yy=(dir.getY(b)+dir.getY(b+1)+dir.getY(b+2))/3, zz=(dir.getZ(b)+dir.getZ(b+1)+dir.getZ(b+2))/3;
    faceReg[f2]=CIDX[classify(zz,yy,xx,side)];
  }
  var vReg=new Uint8Array(nF*3), vReg2=new Uint8Array(nF*3), vMix=new Float32Array(nF*3);
  for(var vq=0;vq<nF*3;vq++){ var gi=IA[vq]; vReg[vq]=reg1[gi]; vReg2[vq]=reg2[gi]; vMix[vq]=regW[gi]; }
  var fUni=new Uint8Array(nF); for(var fq=0;fq<nF;fq++){ var b3=fq*3; fUni[fq]=(vReg[b3]===vReg[b3+1] && vReg[b3]===vReg[b3+2] && !vMix[b3] && !vMix[b3+1] && !vMix[b3+2])?1:0; } // painted in one step
  ng.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nF*9),3));
  g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));
  var mesh=new THREE.Mesh(ng,cortexMat);
  mesh.userData={cortex:true,faceReg:faceReg,vReg:vReg,vReg2:vReg2,vMix:vMix,fUni:fUni};
  drawShared(mesh,g);
  mesh.renderOrder=2;
  brain.add(mesh); cortexMeshes.push(mesh);
  return mesh;
}
// the colour of one corner: its lobe, blended toward the neighbouring lobe near a boundary
var CC=[0,0,0];
function cCol(st,vr,v2,vm,q){ var a=st[vr[q]], w=vm[q]; if(!w) return a; var b=st[v2[q]];
  CC[0]=a[0]+(b[0]-a[0])*w; CC[1]=a[1]+(b[1]-a[1])*w; CC[2]=a[2]+(b[2]-a[2])*w; return CC; }
// the model faces +z with +y up, so the person's left is +x (as in the body model)
var leftHemi=buildHemisphere(1), rightHemi=buildHemisphere(-1);

/* ---- other parts */
function partMaterial(id,rough){
  var m=new THREE.MeshStandardMaterial({color:R[id].color,roughness:rough,metalness:0,emissive:0x000000});
  return m;
}
function addPart(id,geo,mat,deep){
  var m=new THREE.Mesh(geo,mat); m.userData={region:id,deep:!!deep};
  R[id].meshes.push(m); brain.add(m); return m;
}

// cerebellum
(function(){
  var g=new THREE.SphereGeometry(1,180,150), p=g.attributes.position, ao=new Float32Array(p.count);
  for(var i=0;i<p.count;i++){
    var dx=p.getX(i), dy=p.getY(i), dz=p.getZ(i);
    var mid=Math.exp(-Math.pow(dx/0.1,2)), r=1-0.1*mid*Math.max(0,-dz);
    r*=1+0.05*Math.exp(-Math.pow((Math.abs(dx)-0.55)/0.35,2)); // two rounded hemispheres either side of the vermis
    var x=0.56*dx*r, y=0.30*dy*r, z=0.40*dz*r;
    if(y>0) y*=0.8;
    // folia: many thin leaves running side to side, gently curving, cut by the deep horizontal fissure
    var ph=y*95+3*Math.sin(x*5+z*3)+1.2*Math.sin(x*11-z*7), fol=Math.pow(0.5+0.5*Math.cos(ph),3);
    var fis=Math.exp(-Math.pow((y+0.01-0.05*z)/0.02,2))*(1-mid*0.6);
    var groove=Math.max(fol*(1-0.4*mid),fis), s=1-0.035*fol*(1-0.4*mid)-0.06*fis-0.04*mid*Math.max(0,dz+0.2);
    p.setXYZ(i,x*s,-0.38+y*s,-0.62+z*s); ao[i]=1-0.45*Math.min(1,groove);
  }
  g.setAttribute('ao',new THREE.BufferAttribute(ao,1));
  g.computeVertexNormals();
  addPart('cerebellum',g,aoShade(partMaterial('cerebellum',0.6)),false);
})();

// brainstem (three parts sharing one smooth taper)
var stemCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-0.02,0.02),new THREE.Vector3(0,-0.28,0.0),new THREE.Vector3(0,-0.62,-0.12),new THREE.Vector3(0,-1.02,-0.3)]);
function stemTaper(t){ return 1+0.35*Math.exp(-Math.pow((t-0.35)/0.18,2))-0.25*t; }
function stemSeg(id,t0,t1,tub){
  var sub: any=new THREE.Curve(); sub.getPoint=function(t,o){ return stemCurve.getPointAt(t0+(t1-t0)*t,o); };
  var rad=64; tub=tub*4; var g=new THREE.TubeGeometry(sub,tub,0.12,rad,false), p=g.attributes.position, ao=new Float32Array(p.count);
  for(var i=0;i<=tub;i++){
    var c=(sub.getPointAt(i/tub) as any), T=t0+(t1-t0)*i/tub, s=stemTaper(T);
    for(var j=0;j<=rad;j++){
      var idx=i*(rad+1)+j, ox=p.getX(idx)-c.x, oy=p.getY(idx)-c.y, oz=p.getZ(idx)-c.z, ol=Math.hypot(ox,oy,oz)||1;
      var fx=ox/ol, fz=oz/ol, front=Math.max(0,fz), k=1, a=1;
      // midbrain: the two cerebral peduncles on the front, with the hollow between them
      var mb=1-smooth(0.2,0.3,T);
      k+=mb*(0.16*front*Math.exp(-Math.pow((Math.abs(fx)-0.5)/0.28,2))-0.08*front*Math.exp(-Math.pow(fx/0.16,2)));
      a-=mb*0.35*front*Math.exp(-Math.pow(fx/0.16,2));
      // pons: a bulge striped side to side by its crossing fibres, with the shallow basilar groove down the middle
      var pn=smooth(0.24,0.3,T)*(1-smooth(0.55,0.61,T)), str=0.5+0.5*Math.cos(T*340);
      k+=pn*front*(0.05-0.007*str-0.03*Math.exp(-Math.pow(fx/0.12,2)));
      a-=pn*front*(0.08*str+0.15*Math.exp(-Math.pow(fx/0.12,2)));
      // medulla: the two pyramids beside the front midline, and the oval olives further round
      var md=smooth(0.58,0.64,T);
      k+=md*(0.13*front*Math.exp(-Math.pow((Math.abs(fx)-0.27)/0.15,2))-0.07*front*Math.exp(-Math.pow(fx/0.1,2)));
      var ol2=Math.exp(-Math.pow((T-0.72)/0.07,2))*Math.exp(-Math.pow((Math.abs(fx)-0.8)/0.17,2))*Math.max(0,fz+0.4);
      k+=md*0.2*ol2;
      a-=md*(0.3*front*Math.exp(-Math.pow(fx/0.1,2))+0.25*front*Math.exp(-Math.pow((Math.abs(fx)-0.5)/0.08,2)));
      var sk=s*k; ao[idx]=Math.max(0.45,a);
      p.setXYZ(idx,c.x+ox*sk,c.y+oy*sk,c.z+oz*sk);
    }
  }
  g.setAttribute('ao',new THREE.BufferAttribute(ao,1));
  g.computeVertexNormals();
  return addPart(id,g,aoShade(partMaterial(id,0.55)),false);
}
stemSeg('midbrain',0,0.26,12); stemSeg('pons',0.26,0.58,20); stemSeg('medulla',0.58,1,24);
(function(){
  var cg=new THREE.SphereGeometry(0.09,24,16); cg.setAttribute('ao',new THREE.BufferAttribute(new Float32Array(cg.attributes.position.count).fill(1),1)); // no shadowed grooves on the end cap
  var cap=addPart('medulla',cg,R.medulla.meshes[0].material,false);
  cap.position.copy(stemCurve.getPointAt(1)); cap.scale.set(1,0.9,1);
})();

// deep structures
function deepMat(id){ var m=partMaterial(id,0.4); m.transparent=true; m.opacity=0; return m; }
function addDeep(id,geo,mat,x,y,z,sx?,sy?,sz?){
  // rounded parts get a gentle, uneven surface instead of a perfect sphere
  if(geo.type==='SphereGeometry' && !geo.userData.organic){ geo.userData.organic=true; var gp=geo.attributes.position, v=new THREE.Vector3(), o=x*7+z*3;
    for(var i=0;i<gp.count;i++){ v.fromBufferAttribute(gp,i); var r=v.length()||1, k=1+0.05*NOISE(v.x/r*2.2+o,v.y/r*2.2,v.z/r*2.2)+0.02*NOISE(v.x/r*6+o,v.y/r*6+5,v.z/r*6); gp.setXYZ(i,v.x*k,v.y*k,v.z*k); }
    geo.computeVertexNormals(); }
  var m=addPart(id,geo,mat,true); m.position.set(x,y,z);
  if(sx) m.scale.set(sx,sy,sz);
  m.renderOrder=1; m.visible=false; return m;
}
// a curved structure with rounded ends; prof(t) sets how thick it is along its length (t from 0 to 1)
function addDeepTube(id,mat,pts,rad,seg,sx?,prof?){
  var c=new THREE.CatmullRomCurve3(pts.map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); })), RS=20, g=new THREE.TubeGeometry(c,seg*2,rad,RS,false);
  var p=g.attributes.position, L=c.getLength(), q=new THREE.Vector3(), e=Math.min(0.45,1.1*rad/L), T=seg*2;
  for(var i=0;i<=T;i++){ var t=i/T; c.getPointAt(t,q);
    var cap=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,e-t)/e,2)))*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,t-(1-e))/e,2))); // round both ends
    var k=(prof?prof(t):1)*Math.max(0.02,cap);
    for(var j=0;j<=RS;j++){ var idx=i*(RS+1)+j; p.setXYZ(idx,q.x+(p.getX(idx)-q.x)*k,q.y+(p.getY(idx)-q.y)*k,q.z+(p.getZ(idx)-q.z)*k); } }
  g.computeVertexNormals();
  var m=addPart(id,g,mat,true);
  m.renderOrder=1; m.visible=false; if(sx) m.scale.x=sx; return m;
}
function mir(pts,s){ return pts.map(function(a){ return [s*a[0],a[1],a[2]]; }); }
function sph(r){ return new THREE.SphereGeometry(r,28,20); }
(function(){
  var tm=deepMat('thalamus'), hm=deepMat('hippocampus'), am=deepMat('amygdala'), cm=deepMat('callosum'),
      hy=deepMat('hypothalamus'), pm=deepMat('pituitary'), bm=deepMat('basal'), gm=deepMat('cingulate'), im=deepMat('insula');
  [1,-1].forEach(function(s){
    addDeep('thalamus',sph(1),tm,s*0.14,0.12,-0.05,0.12,0.1,0.16);
    var hp=mir([[0.18,0.02,-0.52],[0.26,-0.04,-0.40],[0.33,-0.12,-0.24],[0.37,-0.19,-0.07],[0.36,-0.23,0.07]],s);
    addDeepTube('hippocampus',hm,hp,0.04,40,null,function(t){ return 0.6+0.75*smooth(0.25,0.95,t); });
    addDeep('amygdala',sph(1),am,s*0.34,-0.2,0.18,0.068,0.072,0.095);
    addDeep('hypothalamus',sph(1),hy,s*0.07,-0.04,0.2,0.04,0.05,0.06);
    addDeep('basal',sph(1),bm,s*0.30,0.08,0.12,0.07,0.12,0.2);
    addDeepTube('basal',bm,mir([[0.16,0.28,0.32],[0.19,0.34,0.15],[0.22,0.33,-0.05],[0.26,0.22,-0.28],[0.30,0.06,-0.38]],s),0.04,32,null,function(t){ return 1.55-1.15*smooth(0,0.75,t); });
    addDeepTube('cingulate',gm,mir([[0.06,0.34,0.60],[0.06,0.47,0.46],[0.06,0.55,0.25],[0.06,0.57,0.0],[0.06,0.54,-0.25],[0.06,0.46,-0.45],[0.06,0.35,-0.58]],s),0.035,40);
    addDeep('insula',sph(1),im,s*0.58,0.0,0.08,0.04,0.11,0.17);
  });
  addDeepTube('callosum',cm,[[0,0.27,0.58],[0,0.40,0.47],[0,0.47,0.25],[0,0.49,0],[0,0.46,-0.25],[0,0.40,-0.45],[0,0.30,-0.56]],0.045,48,3.2,function(t){ return 0.78+0.32*Math.exp(-Math.pow(t/0.12,2))+0.5*Math.exp(-Math.pow((t-1)/0.14,2)); });
  addDeep('pituitary',sph(0.045),pm,0,-0.25,0.22);
  addDeepTube('pituitary',pm,[[0,-0.09,0.2],[0,-0.16,0.21],[0,-0.22,0.22]],0.012,10);
})();

/* ---- the fluid's journey: dots that follow the fluid from where it is made to where it rejoins the blood */
var csfFlow=(function(){
  var routes=[], V=function(a){ return new THREE.Vector3(a[0],a[1],a[2]); };
  function route(pts){ var c=new THREE.CatmullRomCurve3(pts.map(V),false,'centripetal'), L=c.getLength(); routes.push({p:c.getSpacedPoints(Math.max(40,Math.round(L*300))),L:L}); }
  var down=[[0,0.03,-0.04],[0,0.02,-0.1],[0,-0.06,-0.083],[0,-0.15,-0.08],[0,-0.24,-0.1],[0,-0.33,-0.18],[0,-0.45,-0.22],[0,-0.6,-0.24],[0,-0.7,-0.28],[0,-0.76,-0.38]];
  [1,-1].forEach(function(s){
    var made=[[s*0.17,0.235,-0.31],[s*0.12,0.315,-0.18],[s*0.085,0.335,-0.04],[s*0.065,0.31,0.14],[s*0.03,0.245,0.175],[0,0.19,0.15],[0,0.1,0.08]];
    // around the cerebellum, then up over the back and top of the brain to the vein along the top
    var over=[[s*0.05,-0.8,-0.62],[s*0.1,-0.7,-0.92],[s*0.12,-0.45,-1.07]].concat([lat(-0.95,-0.1),lat(-0.85,0.4),lat(-0.6,0.72),lat(-0.35,0.88)].map(function(d){ return surfacePoint(d,s,0.035).toArray(); })).concat([[s*0.03,0.79,-0.22]]);
    route(made.concat(down).concat(over));
  });
  route([[0,-0.76,-0.38],[0,-0.95,-0.4],[0,-1.2,-0.42]]); // and down around the spinal cord
  var tot=0; routes.forEach(function(r){ tot+=r.L; });
  var N=160, who=new Uint16Array(N), ph=new Float32Array(N), pos=new Float32Array(N*3), k=0;
  routes.forEach(function(r,ri){ var n=ri===routes.length-1?N-k:Math.round(N*r.L/tot); for(var i=0;i<n && k<N;i++,k++){ who[k]=ri; ph[k]=(i+0.5)/n; } });
  var cv=document.createElement('canvas'); cv.width=cv.height=64; var g=cv.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.45,'rgba(255,255,255,0.85)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64);
  var geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  var pts=new THREE.Points(geo,new THREE.PointsMaterial({color:'#1c7ed6',size:0.045,map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false,depthWrite:false,sizeAttenuation:true}));
  pts.renderOrder=40; pts.visible=false; pts.frustumCulled=false; brain.add(pts);
  function place(){ for(var i=0;i<N;i++){ var r=routes[who[i]], q=r.p[Math.min(r.p.length-1,Math.floor(ph[i]*(r.p.length-1)))], o=i*3; pos[o]=q.x; pos[o+1]=q.y; pos[o+2]=q.z; } geo.attributes.position.needsUpdate=true; }
  place();
  // shown while a fluid space is chosen in Brain mode; returns true while the dots are moving
  return {points:pts, update:function(dt){
    var on=mode==='brain' && !!selected && !!R[selected].fluid && xrayT>0.5 && !cutOn;
    pts.visible=on; if(!on || !flowOn) return false;
    for(var i=0;i<N;i++){ ph[i]+=dt*0.07/routes[who[i]].L; if(ph[i]>=1) ph[i]-=1; }
    place(); return true;
  }};
})();

/* ---- blood vessels */
var vesselMeshes=[], vesselsOn=true, hbT=0;
var flowOn=!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var pulseTex=(function(){
  var cv=document.createElement('canvas'); cv.width=256; cv.height=4;
  var g2=cv.getContext('2d'), gr=g2.createLinearGradient(0,0,256,0);
  gr.addColorStop(0,'#000'); gr.addColorStop(0.3,'#000'); gr.addColorStop(0.42,'#555'); gr.addColorStop(0.5,'#fff');
  gr.addColorStop(0.58,'#555'); gr.addColorStop(0.7,'#000'); gr.addColorStop(1,'#000');
  g2.fillStyle=gr; g2.fillRect(0,0,256,4);
  return new THREE.CanvasTexture(cv);
})();
function lat(u,v){ return [Math.sqrt(Math.max(0,1-u*u-v*v)),v,u]; }
function meridian(u,a0,a1,n){
  var k=Math.sqrt(1-u*u), out=[];
  for(var i=0;i<n;i++){ var a=a0+(a1-a0)*i/(n-1); out.push([k*Math.cos(a),k*Math.sin(a),u]); }
  return out;
}
function surfacePoint(d,side,lift){
  var l=Math.hypot(d[0],d[1],d[2]), dx=d[0]/l, dy=d[1]/l, dz=d[2]/l;
  var u=dz, v=dy, latv=Math.max(0,dx), r=1;
  r += 0.09*latv*Math.exp(-Math.pow((u-0.05)/0.42,2)-Math.pow((v+0.5)/0.28,2));
  var taper=1-0.14*Math.pow(Math.max(0,u),2)-0.08*Math.pow(Math.max(0,-u),2);
  var lx=0.5*dx*r*taper, ly=0.62*dy*r, lz=1.05*dz*r;
  if(ly<0) ly*=0.72;
  lx*=1.028; ly*=1.028; lz*=1.028;
  var by=ly<0?0.446:0.62, nx=lx/0.25, ny=ly/(by*by), nz=lz/1.1025, nl=Math.hypot(nx,ny,nz)||1;
  var x=0.34+lx+nx/nl*lift, y=0.15+ly+ny/nl*lift, z=lz+nz/nl*lift;
  return new THREE.Vector3(side*Math.max(x,0.03),y,z);
}
function SP(list,side){ return list.map(function(d){ return surfacePoint(d,side,0.02); }); }
function VV(list,s){ return list.map(function(a){ return new THREE.Vector3(s*a[0],a[1],a[2]); }); }
function vessel(id,pts,r0,r1,vein?,closed?){
  var curve=new THREE.CatmullRomCurve3(pts,!!closed,'centripetal');
  var L=curve.getLength(), tub=Math.max(16,Math.round(L*70)), rad=8;
  var g=new THREE.TubeGeometry(curve,tub,r0,rad,!!closed);
  if(!closed && r1!==r0){
    var p=g.attributes.position;
    for(var i=0;i<=tub;i++){
      var c=curve.getPointAt(i/tub), s=1+(r1/r0-1)*(i/tub);
      for(var j=0;j<=rad;j++){
        var idx=i*(rad+1)+j;
        p.setXYZ(idx,c.x+(p.getX(idx)-c.x)*s,c.y+(p.getY(idx)-c.y)*s,c.z+(p.getZ(idx)-c.z)*s);
      }
    }
    g.computeVertexNormals();
  }
  var tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1,Math.round(L/0.22)),1); tex.offset.x=Math.random();
  var mat=new THREE.MeshStandardMaterial({color:R[id].color,roughness:0.35,metalness:0.05,emissive:0x000000,emissiveMap:tex});
  var m=addPart(id,g,mat,false);
  m.userData.vessel=true; m.userData.vein=!!vein; m.userData.tex=tex;
  m.userData.glow=new THREE.Color(vein?'#a9c0ff':'#ffb3aa');
  vesselMeshes.push(m); return m;
}
(function(){
  [1,-1].forEach(function(s){
    vessel('carotid',VV([[0.13,-1.15,0.12],[0.14,-0.85,0.16],[0.12,-0.6,0.24],[0.17,-0.44,0.27],[0.13,-0.33,0.25],[0.11,-0.275,0.25]],s),0.03,0.026);
    vessel('vertebral',VV([[0.11,-1.15,-0.2],[0.08,-0.96,-0.11],[0.03,-0.83,-0.06],[0,-0.8,-0.05]],s),0.022,0.02);
    vessel('mca',VV([[0.11,-0.275,0.25],[0.3,-0.2,0.23],[0.5,-0.13,0.2]],s).concat(SP([lat(0.25,-0.16),lat(0.1,-0.12),lat(-0.05,-0.09),lat(-0.2,-0.06),lat(-0.35,-0.02),lat(-0.45,0.05),lat(-0.55,0.15),lat(-0.62,0.25)],s)),0.022,0.011);
    vessel('mca',SP([lat(0.1,-0.12),lat(0.22,0.05),lat(0.33,0.25),lat(0.37,0.45),lat(0.33,0.62)],s),0.014,0.007);
    vessel('mca',SP([lat(-0.05,-0.09),lat(-0.02,0.15),lat(-0.02,0.4),lat(-0.08,0.62)],s),0.014,0.007);
    vessel('mca',SP([lat(-0.2,-0.06),lat(-0.26,0.15),lat(-0.33,0.38),lat(-0.38,0.56)],s),0.013,0.007);
    vessel('mca',SP([lat(0.12,-0.15),lat(0.0,-0.3),lat(-0.15,-0.42),lat(-0.32,-0.5)],s),0.013,0.007);
    vessel('aca',VV([[0.03,-0.27,0.33],[0.025,-0.18,0.55],[0.022,0.05,0.72],[0.022,0.35,0.7],[0.022,0.55,0.5],[0.022,0.66,0.2],[0.022,0.66,-0.15],[0.022,0.58,-0.45]],s),0.016,0.01);
    vessel('aca',SP(meridian(0.3,2.2,1.2,5),s),0.011,0.006);
    vessel('aca',SP(meridian(-0.25,2.2,1.2,5),s),0.011,0.006);
    vessel('pca',VV([[0.03,-0.28,0.17],[0.13,-0.29,0.12],[0.22,-0.29,0.0],[0.27,-0.28,-0.22],[0.24,-0.24,-0.45],[0.16,-0.15,-0.7],[0.12,-0.05,-0.85]],s),0.018,0.012);
    vessel('pca',VV([[0.12,-0.05,-0.85]],s).concat(SP([lat(-0.8,-0.35),lat(-0.88,-0.15),lat(-0.9,0.08),lat(-0.84,0.3)],s)),0.012,0.007);
    vessel('pca',SP([lat(-0.88,-0.15),lat(-0.78,-0.42),lat(-0.62,-0.6)],s),0.011,0.006);
    vessel('veins',VV([[0,-0.12,-1.06],[0.3,-0.14,-0.98],[0.55,-0.17,-0.75],[0.7,-0.2,-0.45],[0.66,-0.36,-0.3],[0.5,-0.56,-0.2],[0.42,-0.82,-0.12],[0.4,-1.15,-0.05]],s),0.03,0.034,true);
    vessel('veins',SP(meridian(0.48,0.0,2.1,7),s),0.009,0.015,true);
    vessel('veins',SP(meridian(0.0,0.05,2.2,8),s),0.009,0.015,true);
    vessel('veins',SP(meridian(-0.48,0.0,2.1,7),s),0.009,0.015,true);
  });
  vessel('vertebral',VV([[0,-0.8,-0.05],[0,-0.62,0.04],[0,-0.45,0.15],[0,-0.33,0.18],[0,-0.28,0.17]],1),0.024,0.022);
  var ring=[]; for(var i=0;i<12;i++){ var th=i/12*Math.PI*2; ring.push(new THREE.Vector3(0.11*Math.cos(th),-0.275,0.25+0.09*Math.sin(th))); }
  vessel('willis',ring,0.015,0.015,false,true);
  vessel('veins',VV([[0,0.3,0.86],[0,0.62,0.6],[0,0.75,0.2],[0,0.74,-0.25],[0,0.58,-0.72],[0,0.18,-1.02],[0,-0.12,-1.06]],1),0.022,0.034,true);
  vessel('veins',VV([[0,0.36,-0.42],[0,0.2,-0.72],[0,-0.1,-1.04]],1),0.02,0.026,true);
})();
function heartbeat(t){ var p=(t*1.15)%1; return Math.max(Math.exp(-Math.pow((p-0.06)/0.05,2)),0.55*Math.exp(-Math.pow((p-0.26)/0.05,2))); }

/* ---- nervous system mode */
var nerveGroup=new THREE.Group(); nerveGroup.visible=false; scene.add(nerveGroup);
var nerveTubes=[], signalsOn=flowOn, NGLOW=new THREE.Color('#fff4c2');
function addN(id,m,parent?){ m.userData={region:id,deep:false,nerve:true}; R[id].meshes.push(m); (parent||nerveGroup).add(m); return m; }
function nmat(id,tex?){ return new THREE.MeshStandardMaterial({color:R[id].color,roughness:0.4,metalness:0,emissive:0x000000,emissiveMap:tex||null}); }
function nerve(id,pts,r0,r1){
  var curve=new THREE.CatmullRomCurve3(pts.map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }),false,'centripetal');
  var L=curve.getLength(), tub=Math.max(10,Math.round(L*90)), rad=7;
  var g=new THREE.TubeGeometry(curve,tub,r0,rad,false);
  if(r1!==r0){
    var p=g.attributes.position;
    for(var i=0;i<=tub;i++){
      var c=curve.getPointAt(i/tub), s=1+(r1/r0-1)*(i/tub);
      for(var j=0;j<=rad;j++){
        var idx=i*(rad+1)+j;
        p.setXYZ(idx,c.x+(p.getX(idx)-c.x)*s,c.y+(p.getY(idx)-c.y)*s,c.z+(p.getZ(idx)-c.z)*s);
      }
    }
    g.computeVertexNormals();
  }
  var tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1,Math.round(L/0.16)),1); tex.offset.x=Math.random();
  var m=addN(id,new THREE.Mesh(g,nmat(id,tex))); m.userData.tex=tex; nerveTubes.push(m); return m;
}
function M(pts,s){ return pts.map(function(a){ return [s*a[0],a[1],a[2]]; }); }
var CY=[1.63,1.45,1.2,0.9,0.6,0.48], CZ=[-0.045,-0.08,-0.13,-0.145,-0.12,-0.11];
function cordZ(y){ if(y>=CY[0]) return CZ[0]; for(var i=1;i<CY.length;i++){ if(y>=CY[i]){ var t=(y-CY[i])/(CY[i-1]-CY[i]); return CZ[i]+(CZ[i-1]-CZ[i])*t; } } return -0.11; }
(function(){
  // see-through body
  var bodyMat=new THREE.MeshStandardMaterial({color:'#9fb3d1',transparent:true,opacity:0.14,roughness:0.8,depthWrite:false});
  function bodyMesh(geo){ var m=new THREE.Mesh(geo,bodyMat); m.renderOrder=3; nerveGroup.add(m); return m; }
  function blob(x,y,z,sx,sy,sz){ var m=bodyMesh(new THREE.SphereGeometry(1,28,20)); m.position.set(x,y,z); m.scale.set(sx,sy,sz); return m; }
  function limb(a,b,r0,r1){
    var A=new THREE.Vector3(a[0],a[1],a[2]), B=new THREE.Vector3(b[0],b[1],b[2]), dir=B.clone().sub(A), len=dir.length();
    var m=bodyMesh(new THREE.CylinderGeometry(r1,r0,len,18,1,true));
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  }
  blob(0,1.78,0,0.2,0.25,0.23);
  limb([0,1.4,-0.01],[0,1.6,-0.02],0.085,0.08);
  var prof=[[0,1.47],[0.12,1.47],[0.3,1.4],[0.42,1.28],[0.41,1.05],[0.36,0.75],[0.32,0.45],[0.34,0.2],[0.37,0.02],[0.33,-0.12],[0.001,-0.16]].map(function(p){ return new THREE.Vector2(p[0],p[1]); });
  var torso=bodyMesh(new THREE.LatheGeometry(prof,40)); torso.scale.set(1,1,0.55);
  [1,-1].forEach(function(s){
    limb([s*0.43,1.3,0],[s*0.56,0.62,0],0.075,0.06); blob(s*0.43,1.3,0,0.075,0.075,0.075); blob(s*0.56,0.62,0,0.06,0.06,0.06);
    limb([s*0.56,0.62,0],[s*0.65,0.02,0.04],0.058,0.042);
    blob(s*0.68,-0.14,0.05,0.035,0.12,0.07);
    limb([s*0.17,-0.05,0],[s*0.2,-1.0,0.02],0.14,0.085); blob(s*0.2,-1.0,0.02,0.085,0.085,0.085);
    limb([s*0.2,-1.0,0.02],[s*0.21,-1.86,0],0.08,0.05);
    blob(s*0.21,-1.95,0.08,0.06,0.045,0.15);
    blob(s*0.075,1.83,0.18,0.03,0.03,0.03);
  });

  // small brain inside the head, built from the Brain mode model
  var mini=new THREE.Group(); mini.position.set(0,1.8,0); mini.scale.setScalar(0.16); nerveGroup.add(mini);
  var bm=nmat('n_brain');
  [leftHemi,rightHemi].concat(R.cerebellum.meshes,R.midbrain.meshes,R.pons.meshes,R.medulla.meshes).forEach(function(src){
    var m=new THREE.Mesh(src.userData.light||src.geometry,bm); m.position.copy(src.position); m.scale.copy(src.scale);
    addN('n_brain',m,mini);
  });

  nerve('n_cord',[[0,1.63,-0.045],[0,1.45,-0.08],[0,1.2,-0.13],[0,0.9,-0.145],[0,0.6,-0.12]],0.028,0.012);
  var gmat=nmat('n_sympathetic');
  [1,-1].forEach(function(s){
    for(var k=0;k<4;k++){
      var x0=0.004+0.004*k, x1=0.015+0.02*k;
      nerve('n_cauda',M([[x0,0.6,-0.12],[x0*1.5,0.35,-0.12],[x1,0.08,-0.13],[x1+0.03,-0.02,-0.12]],s),0.006,0.004);
    }
    nerve('n_cranial',M([[0.02,1.8,0.06],[0.05,1.815,0.13],[0.075,1.83,0.17]],s),0.008,0.007);
    nerve('n_cranial',M([[0.03,1.74,0],[0.07,1.75,0.06]],s),0.008,0.007);
    nerve('n_cranial',M([[0.07,1.75,0.06],[0.09,1.85,0.14],[0.08,1.93,0.17]],s),0.006,0.004);
    nerve('n_cranial',M([[0.07,1.75,0.06],[0.11,1.76,0.14],[0.12,1.74,0.16]],s),0.006,0.004);
    nerve('n_cranial',M([[0.07,1.75,0.06],[0.1,1.66,0.12],[0.08,1.6,0.16]],s),0.006,0.004);
    nerve('n_cranial',M([[0.035,1.73,-0.01],[0.12,1.72,-0.02],[0.17,1.69,0.03],[0.16,1.72,0.12],[0.12,1.78,0.16]],s),0.006,0.004);
    nerve('n_cranial',M([[0.17,1.69,0.03],[0.14,1.62,0.12]],s),0.005,0.004);
    nerve('n_cranial',M([[0.02,1.7,-0.02],[0.06,1.62,0.04],[0.04,1.62,0.12]],s),0.006,0.004);

    nerve('n_vagus',M([[0.03,1.7,-0.03],[0.06,1.62,0],[0.07,1.5,0.02],[0.07,1.38,0.03],[0.06,1.2,0.05],[0.05,1.05,0.06],[0.06,0.85,0.06],[0.08,0.65,0.08],[0.06,0.45,0.09]],s),0.009,0.006);
    nerve('n_vagus',M([[0.06,1.12,0.055],[0.01,1.02,0.09]],s),0.005,0.004);
    nerve('n_vagus',M([[0.06,1.16,0.05],[0.18,1.08,0.02]],s),0.005,0.004);
    nerve('n_vagus',M([[0.08,0.65,0.08],[0.15,0.62,0.12]],s),0.005,0.004);
    nerve('n_vagus',M([[0.06,0.45,0.09],[0.02,0.35,0.12],[0.12,0.3,0.12]],s),0.005,0.004);

    nerve('n_phrenic',M([[0.04,1.52,-0.07],[0.08,1.42,0],[0.11,1.25,0.06],[0.13,1.0,0.08],[0.14,0.82,0.07]],s),0.007,0.006);
    nerve('n_phrenic',M([[0.14,0.82,0.07],[0.22,0.8,0.02]],s),0.005,0.004);
    nerve('n_phrenic',M([[0.14,0.82,0.07],[0.08,0.79,0.13]],s),0.005,0.004);

    var sc=[]; for(var i=0;i<14;i++){ var yy=1.5-0.1*i; sc.push([0.045,yy,cordZ(yy)+0.05]); }
    nerve('n_sympathetic',M(sc,s),0.005,0.005);
    sc.forEach(function(q){ var b=addN('n_sympathetic',new THREE.Mesh(new THREE.SphereGeometry(0.012,12,8),gmat)); b.position.set(s*q[0],q[1],q[2]); });

    for(var k2=0;k2<8;k2++){
      var y=1.24-0.075*k2, zc=cordZ(y), Rr=clamp(0.36+(y-0.75)/0.53*0.06,0.34,0.42);
      nerve('n_intercostal',M([[0.01,y,zc],[0.16,y-0.02,zc-0.01],[Rr*0.85,y-0.05,-0.03],[Rr*0.8,y-0.08,0.08],[0.16,y-0.12,0.18],[0.03,y-0.13,0.19]],s),0.0055,0.0045);
    }

    [1.5,1.45,1.4,1.35,1.3].forEach(function(yb){
      var z0=cordZ(yb);
      nerve('n_brachial',M([[0.02,yb,z0],[0.1,yb-0.03,z0+0.04],[0.22,1.33,-0.02],[0.38,1.24,0]],s),0.007,0.009);
    });
    nerve('n_median',M([[0.38,1.24,0.01],[0.47,0.97,0.04],[0.545,0.64,0.045],[0.6,0.32,0.05],[0.645,0.03,0.06],[0.665,-0.1,0.08],[0.67,-0.2,0.09]],s),0.009,0.006);
    nerve('n_ulnar',M([[0.38,1.23,-0.01],[0.46,0.97,-0.035],[0.52,0.66,-0.05],[0.585,0.33,-0.01],[0.625,0.03,0.02],[0.645,-0.12,0.03],[0.65,-0.22,0.03]],s),0.009,0.006);
    nerve('n_radial',M([[0.39,1.23,-0.02],[0.48,1.03,-0.06],[0.55,0.84,-0.045],[0.585,0.66,0.02],[0.625,0.33,0],[0.675,0.04,0.02],[0.69,-0.1,0]],s),0.009,0.006);

    nerve('n_femoral',M([[0.05,0.25,-0.09],[0.1,0.06,0],[0.15,-0.12,0.08],[0.17,-0.45,0.07],[0.15,-0.95,0.03],[0.17,-1.45,0.02],[0.18,-1.84,0.04]],s),0.011,0.005);
    nerve('n_sciatic',M([[0.05,0.1,-0.13],[0.12,-0.03,-0.13],[0.18,-0.25,-0.09],[0.19,-0.6,-0.065],[0.2,-0.86,-0.05]],s),0.016,0.013);
    nerve('n_tibial',M([[0.2,-0.86,-0.05],[0.2,-1.05,-0.055],[0.205,-1.4,-0.045],[0.19,-1.82,-0.03],[0.19,-1.96,0.05],[0.21,-1.98,0.16]],s),0.01,0.006);
    nerve('n_fibular',M([[0.2,-0.86,-0.05],[0.245,-1.0,-0.03],[0.26,-1.1,0.02],[0.235,-1.45,0.045],[0.22,-1.84,0.05],[0.21,-1.93,0.14]],s),0.009,0.005);
  });
})();

/* ---- fuller nervous system: spine, spinal nerves, plexuses, hands, feet, gut, all cranial nerve paths */
var VY=[];
(function(){
  var bodyMat=nerveGroup.children.filter(function(c){ return !c.userData.region && c.material && c.material.depthWrite===false && Math.abs(c.material.opacity-0.14)<0.01; })[0].material;
  function bm(geo){ var m=new THREE.Mesh(geo,bodyMat); m.renderOrder=3; nerveGroup.add(m); return m; }
  function limb(a,b,r0,r1){
    var A=new THREE.Vector3(a[0],a[1],a[2]), B=new THREE.Vector3(b[0],b[1],b[2]), dir=B.clone().sub(A), len=dir.length();
    var m=bm(new THREE.CylinderGeometry(r1,r0,len,10,1,false)); m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  }
  function blob(x,y,z,sx,sy,sz){ var m=bm(new THREE.SphereGeometry(1,14,10)); m.position.set(x,y,z); m.scale.set(sx,sy,sz); }
  var TOES=[[0.175,0.03],[0.2,0.025],[0.222,0.022],[0.24,0.02],[0.255,0.018]];
  [1,-1].forEach(function(s){
    [[0.1,0.12],[0.065,0.13],[0.03,0.12],[-0.005,0.095]].forEach(function(f){ limb([s*0.68,-0.24,f[0]],[s*0.682,-0.24-f[1],f[0]],0.013,0.011); });
    limb([s*0.672,-0.1,0.11],[s*0.665,-0.21,0.15],0.014,0.012);
    TOES.forEach(function(t){ blob(s*t[0],-1.975,0.235,t[1]*0.6,0.018,t[1]); });
  });
  // vertebral column (for reference)
  var spineMat=new THREE.MeshStandardMaterial({color:'#efe7d6',transparent:true,opacity:0.22,roughness:0.7,depthWrite:false});
  function zv(y){ return (y>=0.48?cordZ(y):-0.11)+0.06; }
  var parts=[];
  for(var i=0;i<7;i++) VY.push(1.6-i*0.036);
  for(var j=0;j<12;j++) VY.push(1.34-j*0.057);
  for(var k=0;k<5;k++) VY.push(0.64-k*0.068);
  VY.forEach(function(y,i){ var r=i<7?0.026:(i<19?0.032:0.04), h=i<7?0.026:(i<19?0.042:0.05);
    var m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),spineMat); m.position.set(0,y,zv(y)); parts.push(m); });
  var sac=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.03,0.22,14),spineMat); sac.position.set(0,0.15,-0.08); sac.rotation.x=0.35; parts.push(sac);
  var coc=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.008,0.05,10),spineMat); coc.position.set(0,0.02,-0.11); coc.rotation.x=0.6; parts.push(coc);
  var sp=new THREE.Mesh(mergeMeshes(parts),spineMat); sp.renderOrder=2; nerveGroup.add(sp);
  parts.forEach(function(m){ m.geometry.dispose(); });

  // 31 pairs of spinal nerves, each with its dorsal root ganglion
  var levels=[1.618];
  for(var c=1;c<7;c++) levels.push(VY[c]+0.018);
  levels.push((VY[6]+VY[7])/2);
  for(var t=0;t<12;t++) levels.push(VY[7+t]-0.028);
  for(var l=0;l<5;l++) levels.push(VY[19+l]-0.034);
  [0.24,0.2,0.16,0.12,0.08,0.03].forEach(function(y){ levels.push(y); });
  var ends={};
  [1,-1].forEach(function(s){
    levels.forEach(function(y,i){
      var low=y<0.6, zc=low?-0.12:cordZ(y), drop=low?0.02:(i<8?0:Math.min(0.03,(i-7)*0.003));
      var a=[0.012,y+drop,zc], mid=[0.045,y,zc+0.005], e=[0.085,y-0.012,zc+0.025];
      if(low){ a=[0.02,y+0.02,-0.12]; }
      nerve('n_spinal',M([a,mid,e],s),0.006,0.005);
      var b=addN('n_spinal',new THREE.Mesh(new THREE.SphereGeometry(0.009,10,8),nmat('n_spinal'))); b.position.set(s*mid[0],mid[1],mid[2]);
      ends[s+'_'+i]=[s*e[0],e[1],e[2]];
    });
    var E=function(i){ return ends[s+'_'+i]; };
    // lumbar plexus (L1-L4) -> femoral and obturator
    [20,21,22,23].forEach(function(i){ var e=E(i); nerve('n_lumbar',[e,[s*0.11,(e[1]+0.3)/2,-0.08],[s*0.1,0.3,-0.08],[s*0.07,0.26,-0.09]],0.007,0.008); });
    nerve('n_obturator',M([[0.1,0.3,-0.08],[0.11,0.15,-0.04],[0.09,0.03,0.01],[0.12,-0.2,0.03],[0.13,-0.5,0.02]],s),0.008,0.005);
    // sacral plexus (L4-S3) -> sciatic, plus the pudendal nerve
    [23,24,25,26,27].forEach(function(i){ var e=E(i); nerve('n_sacral',[e,[s*0.09,(e[1]+0.1)/2,-0.125],[s*0.06,0.1,-0.13]],0.007,0.009); });
    nerve('n_sacral',M([[0.07,0.1,-0.13],[0.05,-0.04,-0.06],[0.02,-0.11,0.03]],s),0.006,0.004);
    // arm: axillary and musculocutaneous
    nerve('n_axillary',M([[0.38,1.24,0],[0.42,1.2,-0.06],[0.47,1.18,-0.04],[0.5,1.2,0.02]],s),0.007,0.005);
    nerve('n_musculo',M([[0.38,1.24,0.01],[0.45,1.08,0.05],[0.52,0.8,0.055],[0.58,0.6,0.05],[0.62,0.3,0.045]],s),0.007,0.004);
    // hand: digital branches
    [[[0.665,-0.1,0.08],[0.668,-0.16,0.12],[0.665,-0.215,0.15]],[[0.67,-0.2,0.09],[0.68,-0.3,0.1],[0.682,-0.355,0.1]],
     [[0.67,-0.2,0.08],[0.68,-0.3,0.065],[0.682,-0.365,0.065]],[[0.67,-0.2,0.075],[0.68,-0.3,0.035],[0.682,-0.355,0.035]]].forEach(function(pth){ nerve('n_median',M(pth,s),0.004,0.0025); });
    [[[0.65,-0.22,0.03],[0.675,-0.28,-0.005],[0.682,-0.33,-0.005]],[[0.65,-0.22,0.03],[0.677,-0.29,0.025],[0.682,-0.355,0.028]]].forEach(function(pth){ nerve('n_ulnar',M(pth,s),0.004,0.0025); });
    nerve('n_radial',M([[0.69,-0.1,0],[0.7,-0.15,0.06],[0.69,-0.2,0.11]],s),0.004,0.0025);
    // foot: plantar (tibial) and top-of-foot (fibular) branches
    TOES.forEach(function(tt){ nerve('n_tibial',M([[0.2,-1.985,0.12],[(0.2+tt[0])/2,-1.986,0.18],[tt[0],-1.985,0.235]],s),0.004,0.0025); });
    TOES.slice(1).forEach(function(tt){ nerve('n_fibular',M([[0.225,-1.92,0.12],[(0.225+tt[0])/2,-1.945,0.18],[tt[0],-1.958,0.23]],s),0.0035,0.0025); });
    nerve('n_fibular',M([[0.21,-1.93,0.14],[0.2,-1.945,0.18],[0.19,-1.955,0.215]],s),0.0035,0.0025);
    // remaining cranial nerve paths
    nerve('n_cranial',M([[0.015,1.8,0.12],[0.015,1.78,0.17],[0.015,1.76,0.2]],s),0.005,0.004);        // olfactory
    nerve('n_cranial',M([[0.02,1.74,0],[0.05,1.79,0.09],[0.07,1.82,0.15]],s),0.005,0.004);           // eye movement
    nerve('n_cranial',M([[0.04,1.72,-0.01],[0.11,1.74,-0.01],[0.18,1.75,0]],s),0.006,0.004);         // hearing and balance
    nerve('n_cranial',M([[0.03,1.7,-0.02],[0.05,1.65,0.03],[0.05,1.6,0.08]],s),0.005,0.004);         // glossopharyngeal
    nerve('n_cranial',M([[0.02,1.6,-0.06],[0.12,1.48,-0.08],[0.28,1.4,-0.1]],s),0.006,0.004);        // accessory
  });
  // enteric nervous system in the gut wall
  var gut=[[[0.02,0.72,0.1],[0.12,0.7,0.13],[0.18,0.62,0.12],[0.12,0.55,0.12],[0.02,0.56,0.1]],
    [[-0.2,0.15,0.08],[-0.22,0.45,0.08],[-0.1,0.5,0.1],[0.1,0.5,0.1],[0.22,0.45,0.08],[0.22,0.15,0.08],[0.1,0.05,0.07]]];
  var ser=[]; for(var r=0;r<5;r++){ var y=0.42-0.06*r, xs=r%2===0?[-0.14,0,0.14]:[0.14,0,-0.14]; xs.forEach(function(x,q){ ser.push([x,y-(q===1?0.012:0),0.1+(q===1?0.02:0)]); }); }
  gut.push(ser);
  gut.forEach(function(pth){
    nerve('n_enteric',pth,0.0055,0.0055);
    var cv=new THREE.CatmullRomCurve3(pth.map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }),false,'centripetal'), L=cv.getLength(), nb=Math.max(2,Math.round(L/0.07));
    for(var b=0;b<=nb;b++){ var p=cv.getPointAt(b/nb), g=addN('n_enteric',new THREE.Mesh(new THREE.SphereGeometry(0.008,8,6),nmat('n_enteric'))); g.position.copy(p); }
  });
})();
/* ---- meninges: three full layers around the whole brain */
var menMeshes=[], meningesOn=false, MEN_LAYERS=['dura','arachnoid','pia'], MEN_N={n_dura:'dura',n_arachnoid:'arachnoid',n_pia:'pia',sc_dura:'dura',sc_arachnoid:'arachnoid',sc_pia:'pia'}, menMats=[];
var MEN_DC=new THREE.Vector3(0.76,0.61,0.25).normalize();
function menVisible(){ return mode==='brain'?meningesOn:!!(mode==='diseases' && D && D.meninges && dView==='brain'); }
function webTex(bg,line,n,curvy,rx,ry){
  var cv=document.createElement('canvas'); cv.width=cv.height=256; var g=cv.getContext('2d');
  g.fillStyle=bg; g.fillRect(0,0,256,256); g.strokeStyle=line; g.lineWidth=1.3;
  for(var i=0;i<n;i++){
    var x=Math.random()*256, y=Math.random()*256; g.beginPath(); g.moveTo(x,y);
    for(var k=0;k<3;k++){ var nx=x+(Math.random()-0.5)*90, ny=y+(Math.random()-0.5)*90;
      if(curvy) g.quadraticCurveTo(x+(Math.random()-0.5)*60,y+(Math.random()-0.5)*60,nx,ny); else g.lineTo(nx,ny); x=nx; y=ny; }
    g.stroke();
  }
  var t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); return t;
}
function menMat(layer,opts,brainOp,diseaseOp){
  var m=new THREE.MeshStandardMaterial(Object.assign({transparent:true,depthWrite:false,roughness:0.6},opts));
  m.userData.layer=layer; m.userData.op=brainOp; m.userData.opD=diseaseOp; menMats.push(m); return m;
}
(function(){
  var mDura=menMat('dura',{color:'#cfd8e6'},0.42,0.16);
  var mFold=menMat('dura',{color:'#cfd8e6',side:THREE.DoubleSide},0.4,0.12);
  var mArach=menMat('arachnoid',{color:'#ffffff',map:webTex('rgba(235,242,250,0.28)','rgba(255,255,255,0.95)',80,false,8,6)},1,0.45);
  var mPia=menMat('pia',{color:'#ffffff',map:webTex('rgba(250,190,198,0.42)','rgba(214,40,57,0.9)',90,true,10,8)},1,0.5);
  var mMMA=menMat('dura',{color:'#d64545',roughness:0.4},1,0.6);
  var RO={pia:3,arachnoid:4,dura:5};
  function addMen(id,g,mat,keep?){ var m=addPart(id,g,mat,false); m.renderOrder=RO[id]; m.visible=false; if(keep) m.userData.keep=true; menMeshes.push(m); return m; }
  function hemiShell(side,lift,clampX){
    var g=new THREE.SphereGeometry(1,128,96), pos=g.attributes.position;
    for(var i=0;i<pos.count;i++){ var p=surfacePoint([pos.getX(i),pos.getY(i),pos.getZ(i)],1,lift); pos.setXYZ(i,side*Math.max(p.x,clampX),p.y,p.z); }
    if(side<0){ var a=g.index.array as Uint16Array; for(var k=0;k<a.length;k+=3){ var t=a[k+1]; a[k+1]=a[k+2]; a[k+2]=t; } }
    g.computeVertexNormals(); return g;
  }
  function stemShell(rf){
    var tub=60, rad=18, g=new THREE.TubeGeometry(stemCurve,tub,0.12*rf,rad,false), p=g.attributes.position;
    for(var i=0;i<=tub;i++){ var c=stemCurve.getPointAt(i/tub), s=stemTaper(i/tub);
      for(var j=0;j<=rad;j++){ var idx=i*(rad+1)+j; p.setXYZ(idx,c.x+(p.getX(idx)-c.x)*s,c.y+(p.getY(idx)-c.y)*s,c.z+(p.getZ(idx)-c.z)*s); } }
    g.computeVertexNormals(); return g;
  }
  function blob(id,mat,c,sc){ var m=addMen(id,new THREE.SphereGeometry(1,48,32),mat); m.position.set(c[0],c[1],c[2]); m.scale.set(sc[0],sc[1],sc[2]); return m; }
  // pia: follows every fold of the cortex, cerebellum and brainstem
  cortexMeshes.forEach(function(src,i){
    var sd=i===0?1:-1, pm=addMen('pia',src.userData.light,mPia);
    pm.scale.setScalar(1.008); pm.position.set(0.34*sd,0.15,0).multiplyScalar(-0.008);
  });
  var cb=R.cerebellum.meshes[0], cbp=addMen('pia',cb.geometry,mPia); cbp.scale.setScalar(1.012); cbp.position.set(0,-0.38,-0.62).multiplyScalar(-0.012);
  addMen('pia',stemShell(1.05),mPia);
  // arachnoid: bridges over the grooves, with fluid beneath
  [1,-1].forEach(function(s){ addMen('arachnoid',hemiShell(s,0.028,0.033),mArach); });
  blob('arachnoid',mArach,[0,-0.39,-0.62],[0.585,0.285,0.425]);
  addMen('arachnoid',stemShell(1.18),mArach);
  // dura: tough outer layer with its folds and the middle meningeal artery
  [1,-1].forEach(function(s){ addMen('dura',hemiShell(s,0.045,0.036),mDura); });
  blob('dura',mDura,[0,-0.39,-0.62],[0.61,0.3,0.45]);
  addMen('dura',stemShell(1.3),mDura);
  [1,-1].forEach(function(s){
    [[lat(0.3,0.05),lat(0.35,0.45),lat(0.3,0.75)],[lat(0.27,0.05),lat(0.05,0.4),lat(-0.15,0.62)]].forEach(function(list){
      var c=new THREE.CatmullRomCurve3(list.map(function(d){ return surfacePoint(d,s,0.052); }),false,'centripetal');
      addMen('dura',new THREE.TubeGeometry(c,30,0.008,6,false),mMMA,true);
    });
  });
  var fp=[[0.86,0.3],[0.6,0.62],[0.2,0.75],[-0.25,0.74],[-0.72,0.58],[-1.02,0.18],[-1.06,-0.1],[-0.75,0.1],[-0.42,0.36],[-0.2,0.6],[0.15,0.62],[0.45,0.52],[0.7,0.4]];
  var sh=new THREE.Shape(); sh.moveTo(fp[0][0],fp[0][1]); for(var i=1;i<fp.length;i++) sh.lineTo(fp[i][0],fp[i][1]); sh.lineTo(fp[0][0],fp[0][1]);
  addMen('dura',new THREE.ShapeGeometry(sh),mFold).rotation.y=-Math.PI/2;
  var OX=[[-0.36,0.66],[-0.45,0.7],[-0.75,0.55],[-0.98,0.3],[-1.06,0.03]];
  function ox(z){ for(var i=1;i<OX.length;i++){ if(z>=OX[i][0]){ var a=OX[i-1],b=OX[i],t=(z-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*t; } } return 0.03; }
  var N=14, M=10, tp=[], ti=[];
  [1,-1].forEach(function(s){
    var base=tp.length/3;
    for(var i=0;i<=N;i++){ var v=i/N, z=-0.36-0.7*v, inner=0.16*Math.pow(1-v,1.5), outer=ox(z), ry=-0.08-0.06*v;
      for(var j=0;j<=M;j++){ var a=j/M; tp.push(s*(inner+(outer-inner)*a), ry+(-0.2-ry)*Math.pow(a,0.8), z); } }
    for(var i2=0;i2<N;i2++) for(var j2=0;j2<M;j2++){ var p=base+i2*(M+1)+j2; ti.push(p,p+M+1,p+1,p+1,p+M+1,p+M+2); }
  });
  var tg=new THREE.BufferGeometry(); tg.setAttribute('position',new THREE.Float32BufferAttribute(tp,3)); tg.setIndex(ti); tg.computeVertexNormals();
  addMen('dura',tg,mFold);
  // body model: three nested layers around the small brain and the spinal cord
  var bodyLayer={n_pia:{c:'#f4a6ad',o:0.32,r:0.033,sh:[0.14,0.095,0.18],end:0.6},n_arachnoid:{c:'#eef3fa',o:0.22,r:0.039,sh:[0.145,0.1,0.185],end:0.08},n_dura:{c:'#c3cfe0',o:0.26,r:0.046,sh:[0.152,0.106,0.193],end:0.08}};
  var cordPts=[[0,1.64,-0.045],[0,1.45,-0.08],[0,1.2,-0.13],[0,0.9,-0.145],[0,0.6,-0.12],[0,0.48,-0.11],[0,0.3,-0.12],[0,0.08,-0.13]];
  Object.keys(bodyLayer).forEach(function(id,li){
    var L=bodyLayer[id], mat=menMat(MEN_N[id],{color:L.c,side:THREE.DoubleSide},L.o,L.o);
    var shell=addN(id,new THREE.Mesh(new THREE.SphereGeometry(1,40,28),mat)); shell.position.set(0,1.835,-0.01); shell.scale.set(L.sh[0],L.sh[1],L.sh[2]); shell.renderOrder=2+li;
    var pts=cordPts.filter(function(p){ return p[1]>=L.end-0.001; });
    var sc=new THREE.CatmullRomCurve3(pts.map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }),false,'centripetal');
    var tube=addN(id,new THREE.Mesh(new THREE.TubeGeometry(sc,80,L.r,14,false),mat)); tube.renderOrder=2+li;
    var end=pts[pts.length-1], cap=addN(id,new THREE.Mesh(new THREE.SphereGeometry(L.r,16,12),mat)); cap.position.set(end[0],end[1],end[2]); cap.renderOrder=2+li;
    if(id==='n_pia'){ var fc=new THREE.CatmullRomCurve3([[0,0.6,-0.12],[0,0.3,-0.12],[0,0.0,-0.13]].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }));
      var fil=addN(id,new THREE.Mesh(new THREE.TubeGeometry(fc,20,0.006,8,false),mat)); fil.renderOrder=2; }
  });
})();
function menOpacity(){
  var body=bodyView(), sel=selected && R[selected] && (R[selected].kind==='cover'?selected:MEN_N[selected]);
  var si=sel?MEN_LAYERS.indexOf(sel):-1;
  menMats.forEach(function(m){
    var base=(mode==='diseases')?m.userData.opD:m.userData.op, faded=si>=0 && MEN_LAYERS.indexOf(m.userData.layer)<si;
    m.opacity=faded?0.05:base; m.userData.faded=faded;
  });
}
function setMeninges(on){
  if(on && cutOn) setCut(false);
  meningesOn=on; if(on) layerCollapsed=false; $('#bMen').setAttribute('aria-pressed',on?'true':'false'); applyVisibility();
  if(!on && selected && R[selected].kind==='cover') select(null);
}
(function(){
  var snm=deepMat('snigra');
  [1,-1].forEach(function(s){ addDeep('snigra',new THREE.SphereGeometry(1,24,16),snm,s*0.06,-0.12,0.04,0.05,0.018,0.035); });
})();
/* ---- the fluid-filled spaces (ventricles) and the choroid plexus that makes their fluid */
// A closed, smooth tube through control points [x,y,z,rx,ry]: rx is the half-width across, ry the half-height
// (or, with `ref`, the half-depth toward that direction). The ends close to a point, so the shape is watertight
// and the slice view can fill its cut face. `under` squashes the side opposite `ref` (the fourth ventricle's
// floor); `bump` adds the soft, frilly surface of the choroid plexus.
function fluidTube(pts,N,M,opts?){
  opts=opts||{};
  var c=new THREE.CatmullRomCurve3(pts.map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }),false,'centripetal');
  var L=c.getLength(), pos=new Float32Array((N+1)*M*3), idx=[], P=new THREE.Vector3(), A=new THREE.Vector3(), B=new THREE.Vector3(), T=new THREE.Vector3(), U=new THREE.Vector3(), S=new THREE.Vector3();
  var REF=opts.ref?new THREE.Vector3().fromArray(opts.ref):new THREE.Vector3(0,1,0), ALT=new THREE.Vector3(0,0,1), maxR=0;
  pts.forEach(function(a){ maxR=Math.max(maxR,a[3],a[4]); });
  var e=Math.min(0.3,1.3*maxR/L);
  for(var i=0;i<=N;i++){
    var t=i/N; c.getPoint(t,P); c.getPoint(Math.min(1,t+0.003),A); c.getPoint(Math.max(0,t-0.003),B); T.subVectors(A,B).normalize();
    var ref=Math.abs(T.dot(REF))>0.9?ALT:REF; U.copy(ref).addScaledVector(T,-ref.dot(T)).normalize(); S.crossVectors(T,U);
    var f=t*(pts.length-1), k=Math.min(pts.length-2,Math.floor(f)), w=f-k; w=w*w*(3-2*w);
    var p0=pts[k], p1=pts[k+1], rx=p0[3]+(p1[3]-p0[3])*w, ry=p0[4]+(p1[4]-p0[4])*w;
    var cap=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,e-t)/e,2)))*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,t-(1-e))/e,2))); // round, closed ends
    for(var j=0;j<M;j++){
      var an=j/M*Math.PI*2, cs=Math.cos(an), sn=Math.sin(an), g=cap;
      if(opts.bump) g*=1+opts.bump*NOISE(P.x*55+cs*1.6,P.y*55+sn*1.6,P.z*55+cs*sn);
      var up=sn<0 && opts.under!=null?ry*opts.under:ry, o=(i*M+j)*3;
      pos[o]=P.x+(S.x*rx*cs+U.x*up*sn)*g; pos[o+1]=P.y+(S.y*rx*cs+U.y*up*sn)*g; pos[o+2]=P.z+(S.z*rx*cs+U.z*up*sn)*g;
    }
  }
  for(var i2=0;i2<N;i2++) for(var j2=0;j2<M;j2++){ var a0=i2*M+j2, a1=i2*M+(j2+1)%M, b0=a0+M, b1=a1+M; idx.push(a0,b0,a1,a1,b0,b1); }
  var g2=new THREE.BufferGeometry(); g2.setAttribute('position',new THREE.BufferAttribute(pos,3)); g2.setIndex(idx);
  // make the triangles face outward (checked on one triangle in the middle of the tube)
  var mid=Math.floor(N/2)*M, va=new THREE.Vector3().fromArray(pos,mid*3), vb=new THREE.Vector3().fromArray(pos,(mid+M)*3), vc=new THREE.Vector3().fromArray(pos,(mid+1)*3), cen=new THREE.Vector3();
  for(var q=0;q<M;q++) cen.add(new THREE.Vector3().fromArray(pos,(mid+q)*3)); cen.multiplyScalar(1/M);
  if(vb.clone().sub(va).cross(vc.clone().sub(va)).dot(va.clone().sub(cen))<0){ for(var r=0;r<idx.length;r+=3){ var tmp=idx[r+1]; idx[r+1]=idx[r+2]; idx[r+2]=tmp; } g2.setIndex(idx); }
  g2.computeVertexNormals();
  return g2;
}
// mirror control points to the other side, keeping their sizes
function mir5(pts,s){ return pts.map(function(a){ return [s*a[0]].concat(a.slice(1)); }); }
var fluidMeshes=[], FLUID_IDS=['lat_vent','third_vent','aqueduct','fourth_vent','choroid'];
function addFluid(id,geo,mat){ var m=addPart(id,geo,mat,true); m.userData.fluid=true; m.renderOrder=1; m.visible=false; fluidMeshes.push(m); return m; }
// the fourth ventricle follows the back of the brainstem: where its floor is, and which way is "away from the brainstem"
function stemBack(t){ var c=stemCurve.getPointAt(t), tg=stemCurve.getTangentAt(t), b=new THREE.Vector3(0,-tg.z,tg.y).normalize(); return {c:c,b:b,r:0.12*stemTaper(t)}; }
(function(){
  var lv=deepMat('lat_vent'), tv=deepMat('third_vent'), aq=deepMat('aqueduct'), fv=deepMat('fourth_vent'), cp=deepMat('choroid');
  [lv,tv,aq,fv].forEach(function(m){ m.roughness=0.25; });
  cp.roughness=0.7;
  [1,-1].forEach(function(s){
    // lateral ventricle: front horn, body, atrium, then the lower (temporal) horn curling down and forward above the hippocampus
    addFluid('lat_vent',fluidTube(mir5([[0.055,0.24,0.46,0.015,0.025],[0.055,0.275,0.38,0.03,0.055],[0.06,0.31,0.25,0.035,0.055],[0.07,0.335,0.10,0.045,0.045],
      [0.085,0.34,-0.06,0.05,0.045],[0.12,0.32,-0.2,0.05,0.045],[0.17,0.25,-0.31,0.045,0.05],[0.24,0.13,-0.36,0.03,0.03],[0.30,0.01,-0.30,0.028,0.018],
      [0.36,-0.08,-0.18,0.028,0.017],[0.40,-0.125,-0.06,0.025,0.016],[0.405,-0.145,0.04,0.012,0.01]],s),160,20),lv);
    // the back (occipital) horn, from the atrium toward the back of the brain
    addFluid('lat_vent',fluidTube(mir5([[0.17,0.25,-0.31,0.04,0.04],[0.175,0.22,-0.44,0.03,0.03],[0.16,0.2,-0.55,0.015,0.015],[0.145,0.19,-0.6,0.005,0.005]],s),40,16),lv);
    // the interventricular foramen: the small opening from the lateral ventricle into the third ventricle
    addFluid('lat_vent',fluidTube(mir5([[0.065,0.3,0.2,0.012,0.012],[0.03,0.245,0.175,0.012,0.012],[0.0,0.2,0.16,0.012,0.012]],s),24,12),lv);
    // choroid plexus along the floor of the body and atrium (its large bulge, the glomus) and into the lower horn
    addFluid('choroid',fluidTube(mir5([[0.055,0.29,0.19,0.006,0.006],[0.07,0.305,0.08,0.012,0.01],[0.09,0.31,-0.07,0.014,0.012],[0.13,0.29,-0.21,0.018,0.016],
      [0.17,0.235,-0.31,0.026,0.024],[0.235,0.12,-0.35,0.016,0.014],[0.29,0.01,-0.29,0.011,0.01],[0.345,-0.075,-0.18,0.01,0.009],[0.38,-0.115,-0.07,0.008,0.007]],s),150,14,{bump:0.35}),cp);
    // and two thin strands in the roof of the third ventricle
    addFluid('choroid',fluidTube(mir5([[0.004,0.195,0.14,0.005,0.005],[0.004,0.2,0.02,0.006,0.006],[0.004,0.186,-0.09,0.005,0.005]],s),40,10,{bump:0.3}),cp);
  });
  // third ventricle: a thin, flat space on the midline, drawn from its side outline, with the hole where the
  // interthalamic adhesion crosses it and the small recesses at its front, bottom and back
  var sh=new THREE.Shape();
  sh.moveTo(0.1,0.21);
  sh.splineThru([[0.15,0.19],[0.17,0.12],[0.2,0.02],[0.235,-0.03],[0.215,-0.06],[0.2,-0.105],[0.17,-0.06],[0.1,-0.035],[0.02,-0.02],[-0.07,-0.005],[-0.1,0.0],
    [-0.13,0.03],[-0.18,0.06],[-0.15,0.09],[-0.17,0.13],[-0.1,0.19],[0.0,0.21],[0.1,0.21]].map(function(a){ return new THREE.Vector2(a[0],a[1]); }));
  var hole=new THREE.Path(); hole.absarc(-0.03,0.1,0.026,0,Math.PI*2,true); sh.holes.push(hole);
  var tg=new THREE.ExtrudeGeometry(sh,{depth:0.012,bevelEnabled:true,bevelThickness:0.006,bevelSize:0.005,bevelSegments:3,curveSegments:24,steps:1});
  tg.rotateY(-Math.PI/2); tg.translate(0.006,0,0); tg.deleteAttribute('uv'); tg.computeVertexNormals();
  addFluid('third_vent',tg,tv);
  // cerebral aqueduct: through the back of the midbrain, from the third ventricle down to the fourth
  var f0=stemBack(0.27), top=f0.c.clone().addScaledVector(f0.b,0.86*f0.r);
  addFluid('aqueduct',fluidTube([[0,0.03,-0.1,0.01,0.01],[0,-0.06,-0.083,0.01,0.01],[0,-0.15,-0.08,0.011,0.011],[0,-0.23,-0.095,0.01,0.01],[0,top.y+0.005,top.z+0.01,0.01,0.01]],60,12),aq);
  // fourth ventricle: tent-shaped, its floor on the back of the pons and upper medulla, its roof peaking into the
  // cerebellum, widest where the pons meets the medulla
  var fp=[], T0=0.27, T1=0.78;
  for(var i=0;i<=10;i++){ var u=i/10, t=T0+(T1-T0)*u, sb=stemBack(t), F=sb.c.clone().addScaledVector(sb.b,0.86*sb.r);
    var wd=0.008+0.1*(u<0.6?Math.sin(Math.PI/2*u/0.6):Math.cos(Math.PI/2*(u-0.6)/0.4)), dp=0.006+0.06*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.1)),1.2);
    fp.push([F.x,F.y,F.z,wd,dp]); }
  addFluid('fourth_vent',fluidTube(fp,90,24,{ref:[0,0,-1],under:0.25}),fv);
  // its two side pockets (lateral recesses), curving around the brainstem to the side openings
  var sbm=stemBack(0.57), Fm=sbm.c.clone().addScaledVector(sbm.b,0.86*sbm.r);
  [1,-1].forEach(function(s){
    addFluid('fourth_vent',fluidTube([[s*0.04,Fm.y,Fm.z-0.008,0.016,0.016],[s*0.1,Fm.y-0.008,Fm.z+0.005,0.016,0.015],[s*0.14,Fm.y-0.015,Fm.z+0.045,0.013,0.012],[s*0.155,Fm.y-0.02,Fm.z+0.085,0.008,0.008]],36,12),fv);
  });
  // choroid plexus in the lower roof of the fourth ventricle
  var cpp=[]; for(var k=0;k<=4;k++){ var u2=0.5+0.35*k/4, sb2=stemBack(T0+(T1-T0)*u2), F2=sb2.c.clone().addScaledVector(sb2.b,0.86*sb2.r+0.6*(0.006+0.06*Math.pow(Math.sin(Math.PI*Math.min(1,u2*1.1)),1.2))); cpp.push([F2.x,F2.y,F2.z,0.007,0.007]); }
  addFluid('choroid',fluidTube(cpp,40,10,{bump:0.3}),cp);
  fluidMeshes.forEach(function(m){ if(m.userData.region==='choroid') m.renderOrder=2; });
})();
/* ---- performance: merge many small tubes into a few meshes (far fewer draw calls) */
function mergeMeshes(list){
  var pos=[],nor=[],uv=[],idx=[],vo=0;
  list.forEach(function(m){
    m.updateMatrix();
    var g=m.geometry.clone(); g.applyMatrix4(m.matrix);
    var P=g.attributes.position.array, N=g.attributes.normal.array, U=g.attributes.uv?g.attributes.uv.array:null, n=P.length/3;
    var t=m.userData.tex, rep=t?t.repeat.x:1, off=t?t.offset.x:0;
    for(var i=0;i<P.length;i++){ pos.push(P[i]); nor.push(N[i]); }
    for(var k=0;k<n;k++){ uv.push(U?U[k*2]*rep+off:0, U?U[k*2+1]:0); }
    if(g.index){ var I=g.index.array; for(var j=0;j<I.length;j++) idx.push(I[j]+vo); } else { for(var q=0;q<n;q++) idx.push(q+vo); }
    vo+=n; g.dispose();
  });
  var out=new THREE.BufferGeometry();
  out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  out.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  out.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  out.setIndex(vo>65535?new THREE.Uint32BufferAttribute(idx,1):new THREE.Uint16BufferAttribute(idx,1));
  out.computeBoundingSphere();
  return out;
}
function mergeGroups(groups,parent){
  var made=[];
  Object.keys(groups).forEach(function(key){
    var list=groups[key]; if(list.length<2 && !list[0].userData.tex){ made.push(list[0]); return; }
    var first=list[0], id=first.userData.region, ud=first.userData;
    var mat=first.material.clone(), tex=null;
    if(ud.tex){ tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; tex.repeat.set(1,1); mat.emissiveMap=tex; }
    var m=new THREE.Mesh(mergeMeshes(list),mat);
    m.renderOrder=first.renderOrder;
    m.userData={region:id,deep:false,tex:tex,vessel:ud.vessel,vein:ud.vein,glow:ud.glow,nerve:ud.nerve,ph:Math.random()*6.28};
    list.forEach(function(o){ if(o.parent) o.parent.remove(o); o.geometry.dispose(); o.material.dispose(); });
    R[id].meshes=R[id].meshes.filter(function(o){ return list.indexOf(o)<0; }).concat([m]);
    parent.add(m); made.push(m);
  });
  return made;
}
(function(){
  var vg={};
  vesselMeshes.forEach(function(m){ var k=m.userData.region; (vg[k]=vg[k]||[]).push(m); });
  vesselMeshes=mergeGroups(vg,brain);
  var ng={};
  function sideKey(m){ m.geometry.computeBoundingSphere(); var cx=m.geometry.boundingSphere.center.x+m.position.x; return cx>0.02?'r':(cx<-0.02?'l':'c'); }
  nerveTubes.forEach(function(m){ var k=m.userData.region+'|'+sideKey(m); (ng[k]=ng[k]||[]).push(m); });
  nerveTubes=mergeGroups(ng,nerveGroup);
  var beads={};
  REGIONS.forEach(function(r){ if(r.mode!=='nerves' || r.id==='n_brain' || MEN_N[r.id]) return;
    R[r.id].meshes.forEach(function(m){ if(!m.userData.tex && m.parent===nerveGroup){ var k=r.id+'|beads|'+sideKey(m); (beads[k]=beads[k]||[]).push(m); } }); });
  mergeGroups(beads,nerveGroup);
  var bodyParts={r:[],l:[],c:[]}, bmat=null;
  nerveGroup.children.slice().forEach(function(ch){
    if(ch.userData.region || !ch.isMesh || !ch.material || ch.material.depthWrite!==false || Math.abs(ch.material.opacity-0.14)>0.01) return;
    bmat=ch.material; ch.updateMatrix(); ch.geometry.computeBoundingSphere();
    var cx=ch.geometry.boundingSphere.center.clone().applyMatrix4(ch.matrix).x;
    bodyParts[cx>0.38?'r':(cx<-0.38?'l':'c')].push(ch);
  });
  ['r','l','c'].forEach(function(k){ var L=bodyParts[k]; if(L.length<2) return;
    var m=new THREE.Mesh(mergeMeshes(L),bmat); m.renderOrder=3; L.forEach(function(o){ nerveGroup.remove(o); o.geometry.dispose(); }); nerveGroup.add(m); });
})();
var stemMats=[];
['midbrain','pons','medulla'].forEach(function(id){ R[id].meshes.forEach(function(m){ if(stemMats.indexOf(m.material)<0){ m.material.transparent=true; stemMats.push(m.material); } }); });
/* ---- spinal cord mode: close-up cross-section and whole cord */
var spineGroup=new THREE.Group(), crossGroup=new THREE.Group(), wholeGroup=new THREE.Group();
spineGroup.visible=false; spineGroup.add(crossGroup); spineGroup.add(wholeGroup); scene.add(spineGroup);
var lvlEls=[], tractsOn=false, sView='cross', showAllPaths=false, pathTubes=[], crossPick=[], wholePick=[];
var CROSS_C=new THREE.Vector3(0.35,-0.08,0.05), WHOLE_C=new THREE.Vector3(0,0.82,-0.1), DEF_X={az:55*Math.PI/180,el:28*Math.PI/180}, DEF_W={az:15*Math.PI/180,el:4*Math.PI/180};
function addS(id,m,parent,ro?){ m.userData={region:id,deep:false,sv:R[id].sv}; R[id].meshes.push(m); parent.add(m); if(ro) m.renderOrder=ro; (R[id].sv==='whole'?wholePick:crossPick).push(m); return m; }
function sMat(id,extra?){ return new THREE.MeshStandardMaterial(Object.assign({color:R[id].color,roughness:0.55,metalness:0},extra||{})); }
function buildCross(){
  var RX=0.5, RY=0.42;
  function ell(a){ return [RX*Math.cos(a),RY*Math.sin(a)]; }
  function arc(a0,a1,n){ var o=[]; for(var i=1;i<n;i++){ o.push(ell(a0+(a1-a0)*i/n)); } return o; }
  function mir(p){ return p.map(function(q){ return [-q[0],q[1]]; }); }
  function shapeOf(pts,holes?){ var sh=new THREE.Shape(); sh.moveTo(pts[0][0],pts[0][1]); for(var i=1;i<pts.length;i++) sh.lineTo(pts[i][0],pts[i][1]); sh.closePath(); (holes||[]).forEach(function(h){ sh.holes.push(h); }); return sh; }
  function ex(id,sh,y0,y1,mat,ro?){
    var g=new THREE.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false,steps:1,curveSegments:40});
    var m=new THREE.Mesh(g,mat); m.rotation.x=-Math.PI/2; m.position.y=y0; return addS(id,m,crossGroup,ro);
  }
  var aT=Math.acos(0.4), aV=-Math.acos(0.6), aB=-Math.acos(0.024), aTop=Math.acos(0.002);
  var T=ell(aT), V=ell(aV);
  var DH=[[0.06,0.08],[0.1,0.2],[0.15,0.31],T,[0.235,0.33],[0.215,0.2],[0.2,0.08]];
  var LH=[[0.25,0.04],[0.31,0.03],[0.335,-0.01],[0.31,-0.05],[0.25,-0.07]];
  var VH=[[0.04,-0.07],[0.12,-0.08],[0.25,-0.07],[0.33,-0.17],[0.32,-0.27],[0.24,-0.31],[0.14,-0.29],[0.07,-0.2]];
  var IZ=[[-0.2,0.08],[0.2,0.08],[0.25,0.04],[0.25,-0.07],[0.12,-0.08],[0.04,-0.07],[-0.04,-0.07],[-0.12,-0.08],[-0.25,-0.07],[-0.25,0.04]];
  var DC=[[0,0.08],[0.06,0.08],[0.1,0.2],[0.15,0.31],T].concat(arc(aT,aTop,10)).concat([[0.002,RY]]);
  var LC=[T,[0.235,0.33],[0.215,0.2],[0.2,0.08],[0.25,0.04],[0.31,0.03],[0.335,-0.01],[0.31,-0.05],[0.25,-0.07],[0.33,-0.17],[0.32,-0.27],V].concat(arc(aV,aT,24));
  var VC=[V,[0.32,-0.27],[0.24,-0.31],[0.14,-0.29],[0.07,-0.2],[0.04,-0.07],[0,-0.07],[0,-0.18],[0.012,-0.19],ell(aB)].concat(arc(aB,aV,10));
  var Y0=-0.5, Y1=0.5, YG=0.515;
  [['sc_dhorn',DH],['sc_lhorn',LH],['sc_vhorn',VH]].forEach(function(e: any){ var mat=sMat(e[0]); ex(e[0],shapeOf(e[1]),Y0,YG,mat); ex(e[0],shapeOf(mir(e[1])),Y0,YG,mat); });
  var hole=new THREE.Path(); hole.absarc(0,0,0.03,0,Math.PI*2,true);
  ex('sc_izone',shapeOf(IZ,[hole]),Y0,YG,sMat('sc_izone'));
  var canal=addS('sc_canal',new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1.03,20),sMat('sc_canal',{emissive:'#0a3a55'})),crossGroup); canal.position.y=0.015;
  [['sc_dcol',DC],['sc_lcol',LC],['sc_vcol',VC]].forEach(function(e: any){ var mat=sMat(e[0]); ex(e[0],shapeOf(e[1]),Y0,Y1,mat); ex(e[0],shapeOf(mir(e[1])),Y0,Y1,mat); });
  // meninges, staggered so every layer shows
  function ring(rx,ry,t){ var sh=new THREE.Shape(); sh.absellipse(0,0,rx,ry,0,Math.PI*2,false,0); var h=new THREE.Path(); h.absellipse(0,0,rx-t,ry-t,0,Math.PI*2,true,0); sh.holes.push(h); return sh; }
  ex('sc_pia',ring(0.512,0.432,0.008),Y0,Y1,menMat('pia',{color:'#f4a6ad',side:THREE.DoubleSide},0.55,0.55),3);
  ex('sc_csf',ring(0.588,0.508,0.074),Y0,0.3,new THREE.MeshStandardMaterial({color:'#7fc8f8',transparent:true,opacity:0.22,depthWrite:false,roughness:0.2}),4);
  ex('sc_arachnoid',ring(0.6,0.52,0.012),Y0,0.3,menMat('arachnoid',{color:'#eef3fa',side:THREE.DoubleSide},0.5,0.5),5);
  ex('sc_dura',ring(0.7,0.62,0.03),Y0,0.08,menMat('dura',{color:'#c3cfe0',side:THREE.DoubleSide},0.62,0.62),6);
  var dm=menMat('pia',{color:'#f4a6ad',side:THREE.DoubleSide},0.6,0.6), tooth=[[0.51,-0.5],[0.69,-0.38],[0.51,-0.24],[0.69,-0.12],[0.51,0],[0.66,0.06],[0.51,0.08]];
  [1,-1].forEach(function(s){ var g=new THREE.ExtrudeGeometry(shapeOf(tooth.map(function(q){ return [s*q[0],q[1]]; })),{depth:0.01,bevelEnabled:false}); var m=new THREE.Mesh(g,dm); m.position.z=-0.005; addS('sc_pia',m,crossGroup,3); });
  // roots, ganglion, spinal nerve, rami, sympathetic ganglion
  function tube(id,pts,r,mat,ro?){ var c=new THREE.CatmullRomCurve3(pts.map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }),false,'centripetal');
    return addS(id,new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(12,Math.round(c.getLength()*50)),r,10,false),mat),crossGroup,ro); }
  var mDR=sMat('sc_droot'), mVR=sMat('sc_vroot'), mN=sMat('sc_nerve'), mS=sMat('sc_symp'), mW=new THREE.MeshStandardMaterial({color:'#f5f5f5',roughness:0.5}), mG=new THREE.MeshStandardMaterial({color:'#9e9e9e',roughness:0.6});
  [1,-1].forEach(function(s){
    [0.36,0.26,0.16,0.06,-0.04,-0.14,-0.24,-0.34].forEach(function(y){
      tube('sc_droot',[[s*T[0],y,-T[1]],[s*0.36,y*0.6-0.03,-0.45],[s*0.55,-0.08,-0.42]],0.011,mDR);
      tube('sc_vroot',[[s*V[0],y,-V[1]],[s*0.42,y*0.6-0.04,0.37],[s*0.55,-0.1,0.3]],0.011,mVR);
    });
    tube('sc_droot',[[s*0.55,-0.08,-0.42],[s*0.68,-0.1,-0.4],[s*0.72,-0.11,-0.385]],0.03,mDR);
    tube('sc_droot',[[s*0.9,-0.14,-0.31],[s*0.98,-0.155,-0.22],[s*1.05,-0.17,-0.12]],0.03,mDR);
    var drg=addS('sc_drg',new THREE.Mesh(new THREE.SphereGeometry(1,24,16),sMat('sc_drg')),crossGroup); drg.position.set(s*0.81,-0.125,-0.35); drg.scale.set(0.13,0.075,0.08); drg.rotation.y=s*0.35;
    tube('sc_vroot',[[s*0.55,-0.1,0.3],[s*0.75,-0.13,0.2],[s*0.92,-0.15,0.02],[s*1.05,-0.17,-0.12]],0.03,mVR);
    tube('sc_nerve',[[s*1.05,-0.17,-0.12],[s*1.15,-0.195,-0.11],[s*1.25,-0.22,-0.1]],0.045,mN);
    tube('sc_nerve',[[s*1.25,-0.22,-0.1],[s*1.3,-0.3,-0.4],[s*1.2,-0.45,-0.75]],0.025,mN);
    tube('sc_nerve',[[s*1.25,-0.22,-0.1],[s*1.5,-0.32,0.15],[s*1.75,-0.45,0.45]],0.038,mN);
    var gang=addS('sc_symp',new THREE.Mesh(new THREE.SphereGeometry(0.075,20,14),mS),crossGroup); gang.position.set(s*1.15,-0.6,0.62);
    tube('sc_symp',[[s*1.15,-0.05,0.69],[s*1.15,-0.6,0.62],[s*1.15,-1.1,0.55]],0.022,mS);
    tube('sc_symp',[[s*1.42,-0.29,0.07],[s*1.3,-0.45,0.35],[s*1.18,-0.56,0.57]],0.014,mW);
    tube('sc_symp',[[s*1.12,-0.56,0.56],[s*1.2,-0.4,0.15],[s*1.27,-0.23,-0.08]],0.012,mG);
  });
  // vertebra
  var bone=new THREE.MeshStandardMaterial({color:'#efe7d6',transparent:true,opacity:0.42,roughness:0.75,depthWrite:false});
  function bm(g,x,y,z,rx?){ var m=addS('sc_vertebra',new THREE.Mesh(g,bone),crossGroup,2); m.position.set(x,y,z); if(rx) m.rotation.x=rx; return m; }
  bm(new THREE.CylinderGeometry(0.55,0.55,0.42,32),0,-0.75,1.15);
  [1,-1].forEach(function(s){ bm(new THREE.BoxGeometry(0.16,0.3,0.6),s*0.66,-0.72,0.45); bm(new THREE.BoxGeometry(0.45,0.14,0.16),s*0.98,-0.72,-0.15); });
  var arch=bm(new THREE.TorusGeometry(0.72,0.1,12,32,Math.PI),0,-0.72,0); arch.rotation.x=-Math.PI/2;
  bm(new THREE.BoxGeometry(0.13,0.28,0.65),0,-0.84,-1.05,0.35);
  // pathways (signals flow in the direction each path is drawn)
  var IN=[[1.75,-0.45,0.45],[1.5,-0.32,0.15],[1.25,-0.22,-0.1],[1.05,-0.17,-0.12],[0.97,-0.15,-0.25],[0.81,-0.125,-0.35],[0.55,-0.08,-0.42],[0.32,0.05,-0.42],[0.2,0.12,-0.385]];
  var OUT=[[0.3,-0.05,0.336],[0.55,-0.1,0.3],[0.85,-0.14,0.1],[1.05,-0.17,-0.12],[1.25,-0.22,-0.1],[1.5,-0.32,0.15],[1.75,-0.45,0.45]];
  function off(p,d){ return p.map(function(a){ return [a[0],a[1]+d,a[2]]; }); }
  var PATHS={
    sc_p_dcol:{lines:[IN.concat([[0.12,0.16,-0.3],[0.08,0.3,-0.28],[0.08,0.6,-0.28],[0.08,0.8,-0.28]])],soma:[[0.81,-0.125,-0.35]]},
    sc_p_stt:{lines:[IN.concat([[0.17,0.12,-0.25]]),[[0.17,0.12,-0.25],[0.06,0.13,-0.06],[0,0.14,0.12],[-0.25,0.18,0.18],[-0.38,0.26,0.12],[-0.38,0.6,0.12],[-0.38,0.8,0.12]]],soma:[[0.81,-0.125,-0.35],[0.17,0.12,-0.25]]},
    sc_p_cst:{lines:[[[0.29,0.8,-0.13],[0.29,0.5,-0.13],[0.29,0.15,-0.12],[0.27,0.02,0.18]],[[0.27,0.02,0.18]].concat(off(OUT,0.02))],soma:[[0.27,0.02,0.18]]},
    sc_p_reflex:{lines:[off(IN,-0.025).concat([[0.16,0.07,-0.22],[0.22,0.02,0.08],[0.27,-0.01,0.18]]),[[0.27,-0.01,0.18]].concat(off(OUT,-0.025))],soma:[[0.81,-0.15,-0.35],[0.27,-0.01,0.18]]},
    sc_p_auto:{lines:[[[0.3,0.8,0.02],[0.31,0.4,0.02],[0.31,0.02,0.01]],[[0.31,0.02,0.01],[0.3,-0.04,0.336],[0.55,-0.09,0.3],[0.85,-0.13,0.1],[1.05,-0.16,-0.12],[1.25,-0.21,-0.1],[1.42,-0.29,0.07],[1.3,-0.45,0.35],[1.15,-0.6,0.62]],[[1.15,-0.6,0.62],[1.2,-0.4,0.15],[1.28,-0.23,-0.08],[1.5,-0.31,0.16],[1.75,-0.44,0.46]]],soma:[[0.31,0.02,0.01],[1.15,-0.6,0.62]]}
  };
  Object.keys(PATHS).forEach(function(id){
    var col=R[id].color, P=PATHS[id];
    P.lines.forEach(function(pts){
      var c=new THREE.CatmullRomCurve3(pts.map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }),false,'centripetal'), L=c.getLength();
      var tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; tex.repeat.set(Math.max(1,Math.round(L/0.18)),1);
      var m=addS(id,new THREE.Mesh(new THREE.TubeGeometry(c,Math.round(L*60),0.016,8,false),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.35,emissiveMap:tex,roughness:0.4})),crossGroup,7);
      m.userData.tex=tex; m.userData.path=true; m.visible=false; pathTubes.push(m);
    });
    P.soma.forEach(function(q){ var m=addS(id,new THREE.Mesh(new THREE.SphereGeometry(0.035,16,12),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.6})),crossGroup,7); m.position.set(q[0],q[1],q[2]); m.userData.path=true; m.visible=false; pathTubes.push(m); });
  });
  /* ---- detail: tract map, gray matter nuclei, neurons, blood supply, disc, dural sleeves */
  function inPoly(x,y,P){ var c=false; for(var i=0,j=P.length-1;i<P.length;j=i++){ if(((P[i][1]>y)!==(P[j][1]>y)) && (x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])) c=!c; } return c; }
  function band(a0,a1,f,n){ var o=[],i; for(i=0;i<=n;i++) o.push(ell(a0+(a1-a0)*i/n)); for(i=n;i>=0;i--){ var q=ell(a0+(a1-a0)*i/n); o.push([q[0]*f,q[1]*f]); } return o; }
  function plate(id,pts,y0,y1,both?){ var mat=sMat(id,{emissive:R[id].color,emissiveIntensity:0.15}); var a=ex(id,shapeOf(pts),y0,y1,mat,8); if(both!==false) ex(id,shapeOf(mir(pts)),y0,y1,mat,8); }
  var d2r=Math.PI/180, TY0=0.501, TY1=0.508;
  plate('sc_t_grac',[[0.004,0.09],[0.035,0.09],[0.072,0.408],[0.004,0.418]],TY0,TY1);
  plate('sc_t_cun',[[0.035,0.09],[0.06,0.09],[0.1,0.2],[0.15,0.31],[0.185,0.365],[0.072,0.408]],TY0,TY1);
  plate('sc_t_lcst',[[0.24,0.22],[0.31,0.2],[0.34,0.12],[0.32,0.05],[0.27,0.05],[0.235,0.1]],TY0,TY1);
  plate('sc_t_dsct',band(55*d2r,8*d2r,0.9,10),TY0,TY1);
  plate('sc_t_vsct',band(4*d2r,-40*d2r,0.9,10),TY0,TY1);
  plate('sc_t_stt',[[0.34,-0.06],[0.39,-0.08],[0.4,-0.15],[0.36,-0.23],[0.335,-0.18],[0.33,-0.12]],TY0,TY1);
  plate('sc_t_acst',[[0.015,-0.2],[0.055,-0.2],[0.065,-0.36],[0.015,-0.41]],TY0,TY1);
  plate('sc_t_vrst',[[0.1,-0.31],[0.2,-0.33],[0.215,-0.37],[0.1,-0.4]],TY0,TY1);
  plate('sc_sg',[[0.13,0.25],[0.15,0.3],[0.19,0.345],[0.215,0.31],[0.21,0.24],[0.17,0.22]],0.516,0.522);
  var ck=new THREE.Shape(); ck.absellipse(0.085,0.11,0.026,0.02,0,Math.PI*2,false,0);
  var ckm=sMat('sc_clarke',{emissive:R.sc_clarke.color,emissiveIntensity:0.2});
  ex('sc_clarke',ck,0.516,0.522,ckm,8); var ck2=new THREE.Shape(); ck2.absellipse(-0.085,0.11,0.026,0.02,0,Math.PI*2,false,0); ex('sc_clarke',ck2,0.516,0.522,ckm,8);
  // neuron cell bodies on the cut face
  function dots(id,P,n,r,col,seed?){
    var mat=new THREE.MeshStandardMaterial({color:col,roughness:0.5}), parts=[], xs=P.map(function(q){return q[0];}), ys=P.map(function(q){return q[1];}), k=0, guard=0;
    var x0=Math.min.apply(null,xs), x1=Math.max.apply(null,xs), y0=Math.min.apply(null,ys), y1=Math.max.apply(null,ys);
    while(k<n && guard++<4000){ var x=x0+Math.random()*(x1-x0), y=y0+Math.random()*(y1-y0); if(!inPoly(x,y,P)) continue;
      [1,-1].forEach(function(s){ var m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6)); m.position.set(s*x,0.518,-y); parts.push(m); }); k++; }
    var mm=addS(id,new THREE.Mesh(mergeMeshes(parts),mat),crossGroup,8); mm.userData.keep=true;
    parts.forEach(function(m){ m.geometry.dispose(); });
  }
  dots('sc_vhorn',[[0.2,-0.12],[0.32,-0.17],[0.31,-0.26],[0.22,-0.29],[0.19,-0.2]],9,0.013,'#311b92');
  dots('sc_vhorn',[[0.07,-0.12],[0.13,-0.12],[0.13,-0.25],[0.08,-0.22]],5,0.012,'#311b92');
  dots('sc_dhorn',DH,18,0.006,'#4a148c');
  dots('sc_lhorn',LH,4,0.008,'#880e4f');
  dots('sc_izone',[[-0.2,0.07],[0.2,0.07],[0.24,0.0],[0.2,-0.06],[-0.2,-0.06],[-0.24,0.0]],10,0.006,'#4e342e');
  // blood supply
  var mA=new THREE.MeshStandardMaterial({color:'#e53935',roughness:0.4}), mVn=new THREE.MeshStandardMaterial({color:'#3f51b5',roughness:0.4});
  tube('sc_blood',[[0,-0.5,0.445],[0,0,0.445],[0,0.5,0.445]],0.018,mA,4);
  tube('sc_blood',[[0.035,-0.5,0.452],[0.035,0,0.452],[0.035,0.5,0.452]],0.009,mVn,4);
  tube('sc_blood',[[0,-0.5,-0.432],[0,0,-0.432],[0,0.5,-0.432]],0.009,mVn,4);
  [1,-1].forEach(function(s){
    tube('sc_blood',[[s*0.15,-0.5,-0.412],[s*0.15,0,-0.412],[s*0.15,0.5,-0.412]],0.012,mA,4);
    tube('sc_blood',[[s*1.22,-0.25,-0.05],[s*0.92,-0.18,0.06],[s*0.6,-0.13,0.34],[s*0.25,-0.1,0.43],[s*0.02,-0.1,0.445]],0.008,mA,4);
    tube('sc_blood',[[s*1.2,-0.25,-0.16],[s*0.85,-0.17,-0.43],[s*0.5,-0.07,-0.46],[s*0.16,0.0,-0.415]],0.007,mA,4);
  });
  [-0.35,-0.05,0.25].forEach(function(y){
    var pts=[]; for(var i=0;i<24;i++){ var a=i/24*Math.PI*2; pts.push(new THREE.Vector3(0.52*Math.cos(a),y,-0.44*Math.sin(a))); }
    addS('sc_blood',new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),60,0.005,6,true),mA),crossGroup,4);
  });
  [0.1,-0.2].forEach(function(y){ tube('sc_blood',[[0,y,0.44],[0,y,0.3],[0,y,0.2]],0.006,mA,4); });
  // intervertebral disc
  var annulus=addS('sc_disc',new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.1,32),new THREE.MeshStandardMaterial({color:'#d7ccc8',transparent:true,opacity:0.6,depthWrite:false,roughness:0.6})),crossGroup,2); annulus.position.set(0,-0.49,1.15);
  var nucleus=addS('sc_disc',new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.24,0.104,24),new THREE.MeshStandardMaterial({color:'#64b5f6',roughness:0.3})),crossGroup); nucleus.position.set(0,-0.49,1.1);
  nucleus.userData.keep=true;
  // dural sleeves around the roots and ganglion
  var sleeve=menMat('dura',{color:'#c3cfe0',side:THREE.DoubleSide},0.35,0.35);
  [1,-1].forEach(function(s){
    var c=new THREE.CatmullRomCurve3([[s*0.66,-0.11,-0.12],[s*0.82,-0.13,-0.16],[s*0.98,-0.155,-0.13],[s*1.08,-0.17,-0.12]].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }));
    var g=new THREE.TubeGeometry(c,24,1,16,false), p=g.attributes.position;
    for(var i=0;i<=24;i++){ var cc=c.getPointAt(i/24), t=i/24, rr=0.26*(1-t)+0.07*t; for(var j=0;j<=16;j++){ var k=i*17+j; p.setXYZ(k,cc.x+(p.getX(k)-cc.x)*rr*0.55,cc.y+(p.getY(k)-cc.y)*rr*0.45,cc.z+(p.getZ(k)-cc.z)*rr); } }
    g.computeVertexNormals(); addS('sc_dura',new THREE.Mesh(g,sleeve),crossGroup,6);
  });
}
function buildWhole(){
  // whole cord at true proportions, inside a faint spine
  var WP=[[0,1.64,-0.045],[0,1.45,-0.08],[0,1.2,-0.13],[0,0.9,-0.145],[0,0.7,-0.13],[0,0.6,-0.12]].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); });
  var WC=new THREE.CatmullRomCurve3(WP,false,'centripetal');
  function tOfY(y){ var lo=0, hi=1; for(var i=0;i<30;i++){ var mid=(lo+hi)/2; if(WC.getPointAt(mid).y>y) lo=mid; else hi=mid; } return (lo+hi)/2; }
  function zOf(y){ return y>=0.6?WC.getPointAt(tOfY(y)).z:-0.12-0.02*(0.6-y)/0.6; }
  function rAt(y){ var r=0.021+0.009*Math.exp(-Math.pow((y-1.45)/0.08,2))+0.007*Math.exp(-Math.pow((y-0.76)/0.05,2)); if(y<0.66) r*=Math.max(0.15,(y-0.6)/0.06); return r; }
  function seg(id,y0,y1){
    var t0=tOfY(y1), t1=tOfY(y0), sub: any=new THREE.Curve(); sub.getPoint=function(t,o){ return WC.getPointAt(t0+(t1-t0)*t,o); };
    var tub=Math.max(10,Math.round((y1-y0)*120)), rad=16, g=new THREE.TubeGeometry(sub,tub,1,rad,false), p=g.attributes.position;
    for(var i=0;i<=tub;i++){ var c=sub.getPointAt(i/tub), r=rAt(c.y); for(var j=0;j<=rad;j++){ var k=i*(rad+1)+j; p.setXYZ(k,c.x+(p.getX(k)-c.x)*r,c.y+(p.getY(k)-c.y)*r,c.z+(p.getZ(k)-c.z)*r); } }
    g.computeVertexNormals(); return addS(id,new THREE.Mesh(g,sMat(id)),wholeGroup);
  }
  seg('sc_cervical',1.36,1.64); seg('sc_thoracic',0.83,1.36); seg('sc_lumbar',0.72,0.83); seg('sc_sacral',0.645,0.72); seg('sc_conus',0.6,0.645);
  var fc=new THREE.CatmullRomCurve3([[0,0.6,-0.12],[0,0.3,-0.125],[0,0.02,-0.135]].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }));
  addS('sc_conus',new THREE.Mesh(new THREE.TubeGeometry(fc,30,0.0035,8,false),sMat('sc_conus')),wholeGroup);
  var top=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshStandardMaterial({color:'#d9a66b',transparent:true,opacity:0.5,depthWrite:false})); top.position.set(0,1.69,-0.04); top.scale.set(0.035,0.06,0.035); wholeGroup.add(top);
  var bone=new THREE.MeshStandardMaterial({color:'#efe7d6',transparent:true,opacity:0.26,roughness:0.7,depthWrite:false}), parts=[];
  VY.forEach(function(y,i){ var r=i<7?0.026:(i<19?0.032:0.04), h=i<7?0.026:(i<19?0.042:0.05), m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),bone); m.position.set(0,y,zOf(y)+0.06); parts.push(m); });
  var sac=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.03,0.22,14),bone); sac.position.set(0,0.15,-0.08); sac.rotation.x=0.35; parts.push(sac);
  var coc=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.008,0.05,10),bone); coc.position.set(0,0.02,-0.11); coc.rotation.x=0.6; parts.push(coc);
  var sp=new THREE.Mesh(mergeMeshes(parts),bone); sp.renderOrder=2; wholeGroup.add(sp);
  // 31 pairs of roots: cord segments sit higher than the openings they leave through
  var origin=[], exit=[1.618];
  function spread(a,b,n){ for(var i=0;i<n;i++) origin.push(n===1?a:a+(b-a)*i/(n-1)); }
  spread(1.62,1.38,8); spread(1.33,0.85,12); spread(0.81,0.73,5); spread(0.71,0.65,5); spread(0.635,0.635,1);
  for(var c=1;c<7;c++) exit.push(VY[c]+0.018);
  exit.push((VY[6]+VY[7])/2);
  for(var t=0;t<12;t++) exit.push(VY[7+t]-0.028);
  for(var l=0;l<5;l++) exit.push(VY[19+l]-0.034);
  [0.24,0.2,0.16,0.12,0.08,0.03].forEach(function(y){ exit.push(y); });
  var mats={};
  [1,-1].forEach(function(s){
    origin.forEach(function(yo,i){
      var ye=exit[i], id=i<8?'sc_cervical':(i<20?'sc_thoracic':'sc_cauda'), m=mats[id]||(mats[id]=new THREE.MeshStandardMaterial({color:i<20?R[id].color:'#ffcc80',roughness:0.5}));
      var pts=[[s*rAt(yo)*0.8,yo,zOf(yo)]];
      if(yo-ye>0.04){ pts.push([s*0.022,yo-0.03,zOf(yo-0.03)]); pts.push([s*0.03,ye+0.02,zOf(ye+0.02)]); } else pts.push([s*0.045,(yo+ye)/2,zOf((yo+ye)/2)+0.005]);
      pts.push([s*0.1,ye-0.012,zOf(ye)+0.025]);
      var cv=new THREE.CatmullRomCurve3(pts.map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }),false,'centripetal');
      addS(id,new THREE.Mesh(new THREE.TubeGeometry(cv,Math.max(6,Math.round(cv.getLength()*60)),0.0045,6,false),m),wholeGroup);
      var b=addS(id,new THREE.Mesh(new THREE.SphereGeometry(0.008,8,6),m),wholeGroup); b.position.set(s*0.07,ye-0.006,zOf(ye)+0.015);
    });
  });
  /* ---- detail: dural sac, lumbar puncture, plexuses, arteries, level labels */
  var sacPts=WP.map(function(v){ return v.clone(); }).concat([new THREE.Vector3(0,0.4,-0.125),new THREE.Vector3(0,0.16,-0.13)]);
  var sc=new THREE.CatmullRomCurve3(sacPts,false,'centripetal'), sg=new THREE.TubeGeometry(sc,120,1,18,false), spp=sg.attributes.position;
  for(var i=0;i<=120;i++){ var cc=sc.getPointAt(i/120), t=i/120, rr=t<0.9?0.05:0.05-(t-0.9)/0.1*0.035; for(var j=0;j<=18;j++){ var k=i*19+j; spp.setXYZ(k,cc.x+(spp.getX(k)-cc.x)*rr,cc.y+(spp.getY(k)-cc.y)*rr,cc.z+(spp.getZ(k)-cc.z)*rr); } }
  sg.computeVertexNormals();
  var sacMat=new THREE.MeshStandardMaterial({color:'#c3cfe0',transparent:true,opacity:0.2,depthWrite:false,roughness:0.6,side:THREE.DoubleSide});
  addS('sc_sac',new THREE.Mesh(sg,sacMat),wholeGroup,3);
  var csfMat=new THREE.MeshStandardMaterial({color:'#7fc8f8',transparent:true,opacity:0.14,depthWrite:false,roughness:0.2});
  var cis=new THREE.CatmullRomCurve3([[0,0.6,-0.12],[0,0.4,-0.125],[0,0.18,-0.13]].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }));
  addS('sc_sac',new THREE.Mesh(new THREE.TubeGeometry(cis,40,0.044,16,false),csfMat),wholeGroup,3);
  // lumbar puncture needle between L3 and L4
  var yLP=(VY[21]+VY[22])/2, zLP=zOf(yLP);
  var nd=new THREE.CatmullRomCurve3([new THREE.Vector3(0,yLP+0.02,-0.55),new THREE.Vector3(0,yLP+0.005,-0.3),new THREE.Vector3(0,yLP,zLP+0.005)]);
  addS('sc_lp',new THREE.Mesh(new THREE.TubeGeometry(nd,20,0.005,8,false),new THREE.MeshStandardMaterial({color:'#b0bec5',metalness:0.6,roughness:0.3})),wholeGroup,4);
  var hub=addS('sc_lp',new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,0.05,14),new THREE.MeshStandardMaterial({color:'#90a4ae',roughness:0.4})),wholeGroup,4); hub.position.set(0,yLP+0.02,-0.58); hub.rotation.x=Math.PI/2;
  var tipm=addS('sc_lp',new THREE.Mesh(new THREE.SphereGeometry(0.012,12,8),new THREE.MeshStandardMaterial({color:'#4fc3f7',emissive:'#0d47a1'})),wholeGroup,4); tipm.position.set(0,yLP,zLP+0.005);
  // plexuses grow from the root exits
  function rootEnd(i,s){ var ye=exit[i]; return [s*0.1,ye-0.012,zOf(ye)+0.025]; }
  var PL: any[]=[['sc_pl_cerv',[0,1,2,3],[0.2,1.53,-0.02],null],['sc_pl_brach',[4,5,6,7,8],[0.27,1.36,-0.04],[0.4,1.3,0.0]],
          ['sc_pl_lumb',[20,21,22,23],[0.2,0.38,-0.06],[0.24,0.15,0.02]],['sc_pl_sacr',[23,24,25,26,27,28],[0.16,0.1,-0.1],[0.2,-0.06,-0.08]]];
  PL.forEach(function(pl){
    var mat=sMat(pl[0]);
    [1,-1].forEach(function(s){
      var hb=[s*pl[2][0],pl[2][1],pl[2][2]];
      pl[1].forEach(function(i){ var e=rootEnd(i,s), c=new THREE.CatmullRomCurve3([e,[(e[0]+hb[0])/2,(e[1]+hb[1])/2,(e[2]+hb[2])/2+0.01],hb].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }));
        addS(pl[0],new THREE.Mesh(new THREE.TubeGeometry(c,16,0.006,6,false),mat),wholeGroup); });
      if(pl[3]){ var c2=new THREE.CatmullRomCurve3([hb,[s*pl[3][0],pl[3][1],pl[3][2]]].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }));
        addS(pl[0],new THREE.Mesh(new THREE.TubeGeometry(c2,10,0.01,8,false),mat),wholeGroup); }
    });
  });
  // thoracic roots continue as short intercostal nerves
  var tm=sMat('sc_thoracic');
  [1,-1].forEach(function(s){ for(var i=8;i<20;i++){ var e=rootEnd(i,s), c=new THREE.CatmullRomCurve3([e,[s*0.18,e[1]-0.02,e[2]+0.04],[s*0.24,e[1]-0.05,e[2]+0.1]].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }));
    addS('sc_thoracic',new THREE.Mesh(new THREE.TubeGeometry(c,12,0.004,6,false),tm),wholeGroup); } });
  // arteries: anterior spinal artery, vertebral origins, artery of Adamkiewicz (left, T10)
  var am=sMat('sc_wart',{roughness:0.4}), ap=[];
  for(var y=1.64;y>=0.6;y-=0.04){ ap.push(new THREE.Vector3(0,y,zOf(y)+rAt(y)+0.005)); }
  addS('sc_wart',new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ap,false,'centripetal'),140,0.004,6,false),am),wholeGroup);
  [1,-1].forEach(function(s){ var c=new THREE.CatmullRomCurve3([[s*0.06,1.76,0.0],[s*0.03,1.7,-0.02],[0,1.64,zOf(1.64)+0.026]].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }));
    addS('sc_wart',new THREE.Mesh(new THREE.TubeGeometry(c,16,0.005,6,false),am),wholeGroup); });
  var yA=exit[16];
  var adk=new THREE.CatmullRomCurve3([[0.16,yA-0.03,zOf(yA)+0.08],[0.08,yA,zOf(yA)+0.06],[0.025,yA+0.07,zOf(yA+0.07)+0.04],[0,yA+0.09,zOf(yA+0.09)+rAt(yA)+0.006],[0,yA+0.03,zOf(yA+0.03)+rAt(yA)+0.006]].map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }),false,'centripetal');
  addS('sc_wart',new THREE.Mesh(new THREE.TubeGeometry(adk,30,0.006,6,false),am),wholeGroup);
  // vertebral level labels
  [['C1',VY[0]],['C7',VY[6]],['T1',VY[7]],['T6',VY[12]],['T12',VY[18]],['L1',VY[19]],['L3',VY[21]],['L5',VY[23]],['Sacrum',0.18],['Coccyx',0.02]].forEach(function(a: any){
    var el=document.createElement('div'); el.className='label lvl'; el.textContent=a[0]; labelsEl.appendChild(el);
    lvlEls.push({el:el,p:new THREE.Vector3(-0.11,a[1],zOf(a[1])+0.06)});
  });
}
var spineBuilt=false;
function buildSpine(){ if(spineBuilt) return; spineBuilt=true; buildCross(); buildWhole(); }
function spineFit(availH){ return sView==='whole'?Math.max(2.0*H/(0.728*availH),0.9*H/(0.728*W)):Math.max(3.4*H/(0.728*availH),3.6*H/(0.728*W)); }
function setSView(v){
  if(v===sView) return;
  sView=v; if(selected && R[selected].sv && R[selected].sv!==v){ selected=null; panel.classList.remove('open'); app.classList.remove('panel-open'); }
  $('#svCross').classList.toggle('on',v==='cross'); $('#svWhole').classList.toggle('on',v==='whole');
  $('#svCross').setAttribute('aria-selected',v==='cross'?'true':'false'); $('#svWhole').setAttribute('aria-selected',v==='whole'?'true':'false');
  setHover(null); applyVisibility(); refreshUI(); resetView(); layout();
}
function tractVisible(id){ if(tractsOn || selected===id) return true; var sp=selected && R[selected] && R[selected].kind==='path'?R[selected]:null; return !!(sp && sp.rel.indexOf(id)>=0); }
function setTracts(on){ tractsOn=on; $('#bTracts').setAttribute('aria-pressed',on?'true':'false'); applyVisibility(); }
function setPaths(on){ showAllPaths=on; $('#bPaths').setAttribute('aria-pressed',on?'true':'false'); applyVisibility(); }
function applySpineHighlight(){
  var sp=selected && R[selected] && R[selected].kind==='path'?R[selected]:null; if(!sp) return;
  REGIONS.forEach(function(r){
    if(r.mode!=='spine' || r.kind==='path') return;
    var c=stateColors[r.id][sp.rel.indexOf(r.id)>=0?'sel':'normal'], k=sp.rel.indexOf(r.id)>=0?0.25:0, seen=[];
    r.meshes.forEach(function(m){ if(seen.indexOf(m.material)>=0 || m.material.userData.layer || m.userData.keep) return; seen.push(m.material); m.material.color.setRGB(c[0],c[1],c[2]); m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k); });
  });
}
CORTEX_IDS.forEach(function(id){ R[id].meshes=cortexMeshes; });
var pickables=[].concat(cortexMeshes);
REGIONS.forEach(function(r){ if(r.kind!=='cortex' && r.mode!=='nerves' && r.mode!=='spine') pickables=pickables.concat(r.meshes); });
var nervePickables=[]; REGIONS.forEach(function(r){ if(r.mode==='nerves') nervePickables=nervePickables.concat(r.meshes); });
var deepMeshes=pickables.filter(function(m){ return m.userData.deep; });

/* ---- state colors */
var stateColors={};
REGIONS.forEach(function(r){
  var c=new THREE.Color(r.color), lum=0.3*c.r+0.59*c.g+0.11*c.b, white=new THREE.Color(1,1,1), gray=new THREE.Color(lum,lum,lum);
  var sel=c.clone().lerp(white,0.14).multiplyScalar(1.06);
  var hov=c.clone().lerp(white,0.16);
  var dim=c.clone().lerp(gray,0.72).multiplyScalar(0.6);
  function a(x){ return [Math.min(1,x.r),Math.min(1,x.g),Math.min(1,x.b)]; }
  stateColors[r.id]={normal:a(c),sel:a(sel),hov:a(hov),dim:a(dim)};
});

/* ---- label anchors from the real cortex surface */
var anchors: Record<string, any>={};
function surfAnchors(mesh,sign,ids){
  var pos=mesh.geometry.attributes.position, nor=mesh.geometry.attributes.normal, fr=mesh.userData.faceReg, nF=fr.length;
  var cents=new Float32Array(nF*6), acc={};
  ids.forEach(function(id){ acc[id]={sx:0,sy:0,sz:0,n:0}; });
  for(var f=0;f<nF;f++){
    var b=f*3, cx=0,cy=0,cz=0,nx=0,ny=0,nz=0;
    for(var k=0;k<3;k++){ cx+=pos.getX(b+k); cy+=pos.getY(b+k); cz+=pos.getZ(b+k); nx+=nor.getX(b+k); ny+=nor.getY(b+k); nz+=nor.getZ(b+k); }
    var l=Math.hypot(nx,ny,nz)||1;
    cents[f*6]=cx/3; cents[f*6+1]=cy/3; cents[f*6+2]=cz/3; cents[f*6+3]=nx/l; cents[f*6+4]=ny/l; cents[f*6+5]=nz/l;
    var a=acc[CORTEX_IDS[fr[f]]];
    if(a && sign*nx/l>0.25){ a.sx+=cx/3; a.sy+=cy/3; a.sz+=cz/3; a.n++; }
  }
  ids.forEach(function(id){
    var a=acc[id]; if(!a.n) return;
    var ax=a.sx/a.n, ay=a.sy/a.n, az=a.sz/a.n, best=-1, bd=1e9;
    for(var f=0;f<nF;f++){
      if(CORTEX_IDS[fr[f]]!==id || sign*cents[f*6+3]<=0.25) continue;
      var d=Math.pow(cents[f*6]-ax,2)+Math.pow(cents[f*6+1]-ay,2)+Math.pow(cents[f*6+2]-az,2);
      if(d<bd){ bd=d; best=f; }
    }
    if(best>=0){ var o=best*6; anchors[id]={p:new THREE.Vector3(cents[o],cents[o+1],cents[o+2]),n:new THREE.Vector3(cents[o+3],cents[o+4],cents[o+5])}; }
  });
}
surfAnchors(leftHemi,1,['prefrontal','premotor','motor','sensory','parietal','occipital','temporal','auditory','broca','wernicke']);
anchors.cerebellum={p:new THREE.Vector3(0.5,-0.43,-0.9),n:new THREE.Vector3(0.82,-0.17,-0.56)};
[['midbrain',0.13],['pons',0.42],['medulla',0.8]].forEach(function(a: any){
  var c=stemCurve.getPointAt(a[1]); c.x+=0.12*stemTaper(a[1])+0.02;
  anchors[a[0]]={p:c,n:new THREE.Vector3(1,0,0)};
});
anchors.thalamus={p:new THREE.Vector3(0.14,0.12,-0.05),n:null};
anchors.hypothalamus={p:new THREE.Vector3(0.07,-0.04,0.2),n:null};
anchors.pituitary={p:new THREE.Vector3(0,-0.25,0.22),n:null};
anchors.basal={p:new THREE.Vector3(0.30,0.08,0.12),n:null};
anchors.hippocampus={p:new THREE.Vector3(0.36,-0.2,-0.02),n:null};
anchors.amygdala={p:new THREE.Vector3(0.34,-0.2,0.18),n:null};
anchors.cingulate={p:new THREE.Vector3(0.06,0.57,0),n:null};
anchors.insula={p:new THREE.Vector3(0.58,0,0.08),n:null};
anchors.callosum={p:new THREE.Vector3(0,0.49,0),n:null};
anchors.snigra={p:new THREE.Vector3(0.06,-0.12,0.04),n:null};
anchors.lat_vent={p:new THREE.Vector3(0.085,0.36,-0.06),n:null};
anchors.third_vent={p:new THREE.Vector3(0,0.05,0.1),n:null};
anchors.aqueduct={p:new THREE.Vector3(0,-0.15,-0.08),n:null};
anchors.fourth_vent={p:new THREE.Vector3(0,-0.47,-0.24),n:null};
anchors.choroid={p:new THREE.Vector3(0.17,0.235,-0.31),n:null};
anchors.dura={p:surfacePoint([MEN_DC.x,MEN_DC.y,MEN_DC.z],1,0.07),n:MEN_DC.clone()};
anchors.arachnoid={p:surfacePoint(lat(0.62,0.05),1,0.05),n:new THREE.Vector3().fromArray(lat(0.62,0.05)).normalize()};
anchors.pia={p:surfacePoint(lat(-0.62,-0.1),1,0.03),n:new THREE.Vector3().fromArray(lat(-0.62,-0.1)).normalize()};
anchors.carotid={p:new THREE.Vector3(0.14,-0.85,0.16),n:null};
anchors.vertebral={p:new THREE.Vector3(0,-0.62,0.07),n:new THREE.Vector3(0,0,1)};
anchors.willis={p:new THREE.Vector3(0.11,-0.29,0.25),n:new THREE.Vector3(0,-1,0)};
anchors.aca={p:new THREE.Vector3(0.022,0.68,0.2),n:new THREE.Vector3(0,1,0)};
anchors.mca={p:surfacePoint(lat(-0.05,-0.09),1,0.04),n:new THREE.Vector3(1,0,-0.05).normalize()};
anchors.pca={p:surfacePoint(lat(-0.88,-0.15),1,0.04),n:new THREE.Vector3(0.45,-0.15,-0.88).normalize()};
anchors.veins={p:new THREE.Vector3(0,0.77,-0.25),n:new THREE.Vector3(0,1,0)};
[['n_brain',0,1.93,0],['n_cord',0,1.1,-0.14],['n_cauda',0.03,0.15,-0.13],['n_cranial',0.1,1.7,0.12],['n_vagus',0.07,1.38,0.03],
 ['n_phrenic',0.13,1.0,0.08],['n_sympathetic',0.045,0.6,-0.07],['n_intercostal',0.32,0.95,0.06],['n_brachial',0.25,1.3,-0.01],
 ['n_median',0.6,0.32,0.05],['n_ulnar',0.52,0.66,-0.05],['n_radial',0.55,0.84,-0.045],['n_femoral',0.17,-0.45,0.07],
 ['n_sciatic',0.19,-0.6,-0.065],['n_dura',0.046,0.22,-0.12],['n_spinal',0.085,0.9,-0.12],['n_enteric',-0.12,0.3,0.12],['n_axillary',0.47,1.18,-0.05],['n_musculo',0.5,0.92,0.05],['n_lumbar',0.11,0.36,-0.07],['n_sacral',0.09,0.13,-0.13],['n_obturator',0.13,-0.3,0.03],['n_arachnoid',0.039,0.75,-0.12],['n_pia',0.03,1.05,-0.14],['n_tibial',0.205,-1.4,-0.045],['n_fibular',0.235,-1.45,0.045]].forEach(function(a: any){
  anchors[a[0]]={p:new THREE.Vector3(a[1],a[2],a[3]),n:null};
});
[['sec_cns',0,1.15,-0.14],['sec_pns',0.62,0.33,0],['sec_sensory',0.67,-0.2,0.09],['sec_motor',0.2,-0.86,-0.05],['sec_somatic',0.17,-0.45,0.07],
 ['sec_autonomic',-0.045,1.0,-0.06],['sec_sympathetic',0.045,0.6,-0.07],['sec_parasympathetic',0.07,1.38,0.03]].forEach(function(a: any){ anchors[a[0]]={p:new THREE.Vector3(a[1],a[2],a[3]),n:null}; });
var PRIORITY_S=['sec_cns','sec_pns','sec_sensory','sec_motor','sec_somatic','sec_autonomic','sec_sympathetic','sec_parasympathetic'];
[['sc_dhorn',0.17,0.53,-0.3],['sc_vhorn',0.27,0.53,0.22],['sc_lhorn',0.34,0.53,0.0],['sc_izone',-0.15,0.53,0.0],['sc_canal',0,0.56,0],
 ['sc_dcol',0.06,0.51,-0.33],['sc_lcol',0.43,0.51,-0.12],['sc_vcol',0.12,0.51,0.34],['sc_droot',0.62,-0.09,-0.41],['sc_drg',0.81,-0.04,-0.35],
 ['sc_vroot',0.66,-0.12,0.26],['sc_nerve',1.4,-0.27,0.03],['sc_symp',1.15,-0.5,0.62],['sc_pia',-0.51,0.42,0.05],['sc_csf',-0.55,0.28,-0.1],
 ['sc_arachnoid',-0.6,0.26,0.12],['sc_dura',-0.7,0.05,0.1],['sc_vertebra',0,-0.84,-1.1],['sc_cervical',0.06,1.5,-0.07],['sc_thoracic',0.04,1.1,-0.14],
 ['sc_lumbar',0.05,0.77,-0.13],['sc_t_grac',0.03,0.52,-0.3],['sc_t_cun',0.11,0.52,-0.3],['sc_t_lcst',0.29,0.52,-0.13],['sc_t_acst',0.04,0.52,0.3],['sc_t_dsct',0.42,0.52,-0.17],['sc_t_vsct',0.46,0.52,0.1],['sc_t_stt',0.37,0.52,0.15],['sc_t_vrst',0.16,0.52,0.36],['sc_sg',0.17,0.535,-0.28],['sc_clarke',0.085,0.535,-0.11],['sc_blood',0,0.15,0.47],['sc_disc',0,-0.47,1.7],['sc_sac',0.06,0.3,-0.13],['sc_lp',0,0.5,-0.42],['sc_wart',-0.09,0.98,-0.1],['sc_pl_cerv',0.2,1.53,-0.02],['sc_pl_brach',0.3,1.34,-0.03],['sc_pl_lumb',0.21,0.36,-0.05],['sc_pl_sacr',0.17,0.09,-0.1],['sc_sacral',0.05,0.68,-0.125],['sc_conus',0.03,0.42,-0.125],['sc_cauda',0.08,0.3,-0.12]].forEach(function(a: any){ anchors[a[0]]={p:new THREE.Vector3(a[1],a[2],a[3]),n:null}; });
var PRIORITY_SP=['sc_t_lcst','sc_t_stt','sc_t_grac','sc_t_cun','sc_t_dsct','sc_t_vsct','sc_t_acst','sc_t_vrst','sc_dcol','sc_lcol','sc_vcol','sc_dhorn','sc_vhorn','sc_lhorn','sc_canal','sc_droot','sc_drg','sc_vroot','sc_nerve','sc_symp','sc_dura','sc_arachnoid','sc_pia','sc_csf','sc_izone','sc_vertebra','sc_cervical','sc_thoracic','sc_lumbar','sc_sacral','sc_conus','sc_cauda','sc_sg','sc_clarke','sc_blood','sc_disc','sc_sac','sc_lp','sc_wart','sc_pl_cerv','sc_pl_brach','sc_pl_lumb','sc_pl_sacr'];
var PRIORITY_N=['n_brain','n_cord','n_spinal','n_enteric','n_dura','n_arachnoid','n_pia','n_sciatic','n_brachial','n_vagus','n_median','n_ulnar','n_radial','n_femoral','n_tibial','n_fibular','n_intercostal','n_phrenic','n_cranial','n_sympathetic','n_cauda','n_axillary','n_musculo','n_lumbar','n_sacral','n_obturator'];
var LABEL_OFFSET={};

/* ---- brain pathways: glowing routes that signals take through the brain (left side shown; +x is the left) */
// Each route is a list of segments; signals flow from the first point to the last. 's' marks relay stations.
// Points are placed on the model itself: S() is a spot in the brainstem at height y, offset from its centre line
// (dx: + is the left side, dz: + is the front); ON() is the centre of a curved part where it crosses depth z.
function S(y,dx,dz){ var lo=0,hi=1,q=new THREE.Vector3(); for(var k=0;k<30;k++){ var m=(lo+hi)/2; stemCurve.getPoint(m,q); if(q.y>y) lo=m; else hi=m; } stemCurve.getPoint((lo+hi)/2,q); return [q.x+dx,y,q.z+dz]; }
function ON(id,z,dy?){ var sx=0,sy=0,sz=0,n=0,v=new THREE.Vector3(); brain.updateMatrixWorld(true);
  R[id].meshes.forEach(function(m){ var pa=m.geometry.attributes.position; for(var k=0;k<pa.count;k++){ v.fromBufferAttribute(pa,k).applyMatrix4(m.matrixWorld); if(v.x>0 && Math.abs(v.z-z)<0.03){ sx+=v.x; sy+=v.y; sz+=v.z; n++; } } });
  return n?[sx/n,sy/n+(dy||0),sz/n]:[0.06,0.45,z]; }
var BP_ROUTES={
  // motor cortex -> posterior limb of the internal capsule -> cerebral peduncle -> basilar pons -> pyramid -> crosses -> lateral corticospinal tract
  bp_motor:{segs:[[[0.52,0.58,0.05],[0.36,0.42,0.03],[0.245,0.14,-0.02],S(-0.12,0.08,0.07),S(-0.42,0.06,0.08),S(-0.72,0.04,0.06),S(-0.93,0,0.03),S(-1.0,-0.04,-0.01),S(-1.08,-0.05,-0.02)]],
    s:[[0.52,0.58,0.05],S(-1.08,-0.05,-0.02)], lab:[0.36,0.42,0.03]},
  // dorsal columns (right side) -> gracile and cuneate nuclei -> cross -> medial lemniscus -> VPL of the thalamus -> postcentral gyrus
  bp_touch:{segs:[[S(-1.08,-0.04,-0.05),S(-0.97,-0.045,-0.05),S(-0.88,0,-0.01),S(-0.8,0.03,0),S(-0.46,0.045,-0.04),S(-0.17,0.07,-0.03),[0.18,0.08,-0.09],[0.3,0.3,-0.08],[0.6,0.5,-0.1]]],
    s:[S(-0.97,-0.045,-0.05),[0.18,0.08,-0.09],[0.6,0.5,-0.1]], lab:[0.3,0.3,-0.08]},
  // spinothalamic tract (already crossed in the cord) up the side of the brainstem -> thalamus -> sensory cortex, insula, anterior cingulate
  bp_pain:{segs:[[S(-1.08,0.05,0),S(-0.8,0.065,-0.01),S(-0.46,0.09,-0.02),S(-0.17,0.1,0),[0.16,0.06,-0.04]],
      [[0.16,0.06,-0.04],[0.3,0.32,-0.06],[0.6,0.5,-0.1]],[[0.16,0.06,-0.04],[0.4,0.05,0.04],[0.56,0.0,0.08]],[[0.16,0.06,-0.04],[0.1,0.25,0.07],ON('cingulate',0.2)]],
    s:[[0.16,0.06,-0.04],[0.6,0.5,-0.1],[0.56,0.0,0.08],ON('cingulate',0.2)], lab:S(-0.46,0.09,-0.02)},
  // hippocampus -> fornix (over the thalamus) -> mammillary body -> mammillothalamic tract -> anterior thalamus -> cingulate -> cingulum -> back to the hippocampus
  bp_memory:{segs:[[[0.28,-0.12,-0.2],[0.2,0.0,-0.45],[0.08,0.22,-0.3],[0.04,0.27,-0.05],[0.04,0.15,0.13],[0.06,-0.05,0.17]],
      [[0.06,-0.05,0.17],[0.08,0.05,0.08],[0.12,0.17,0.04]],[[0.12,0.17,0.04],[0.09,0.33,0.04],ON('cingulate',0.0)],
      [ON('cingulate',0.0),ON('cingulate',-0.3),[0.1,0.3,-0.55],[0.2,0.05,-0.52],[0.27,-0.1,-0.3]]],
    s:[[0.28,-0.12,-0.2],[0.06,-0.05,0.17],[0.12,0.17,0.04],ON('cingulate',0.0)], lab:[0.08,0.22,-0.3]},
  // ventral tegmental area -> (medial forebrain bundle) -> nucleus accumbens, and -> prefrontal cortex
  bp_reward:{segs:[[[0.03,-0.13,0.07],[0.1,-0.07,0.15],[0.255,0.02,0.2]],[[0.03,-0.13,0.07],[0.06,0.0,0.22],[0.15,0.15,0.4],[0.47,0.26,0.75]]],
    s:[[0.03,-0.13,0.07],[0.255,0.02,0.2],[0.47,0.26,0.75]], lab:[0.06,-0.36,0.1]},
  bp_bg:{segs:[[[0.06,-0.12,0.04],[0.14,-0.02,0.06],[0.27,0.1,0.1]],[[0.27,0.1,0.1],[0.23,0.05,0.06],[0.14,0.12,0.05]],
      [[0.14,0.12,0.05],[0.3,0.36,0.06],[0.52,0.55,0.15]],[[0.52,0.55,0.15],[0.45,0.4,0.2],[0.3,0.18,0.18],[0.27,0.1,0.12]]],
    s:[[0.06,-0.12,0.04],[0.27,0.1,0.1],[0.14,0.12,0.05],[0.52,0.55,0.15]], lab:[0.3,0.36,0.06]},
  bp_language:{segs:[[[0.72,0.04,0.06],[0.7,0.12,-0.32],[0.66,0.3,-0.25],[0.64,0.36,0.05],[0.68,0.28,0.35],[0.7,0.13,0.47],[0.72,0.3,0.12]]],
    s:[[0.72,0.04,0.06],[0.7,0.12,-0.32],[0.7,0.13,0.47],[0.72,0.3,0.12]], lab:[0.64,0.36,0.05]},
  bp_fear:{segs:[[[0.15,0.08,-0.02],[0.25,-0.05,0.08],[0.33,-0.19,0.17]],[[0.15,0.08,-0.02],[0.4,0.1,0.0],[0.72,0.04,0.06],[0.55,-0.1,0.12],[0.33,-0.19,0.17]],
      [[0.33,-0.19,0.17],[0.2,-0.12,0.22],[0.07,-0.05,0.2],[0.02,-0.09,0.21],[0.005,-0.16,0.21],[0.0,-0.25,0.22]],[[0.33,-0.19,0.17],[0.2,-0.17,0.05],[0.04,-0.15,-0.08],[0.04,-0.5,-0.13],[0.04,-0.84,-0.24]]],
    s:[[0.15,0.08,-0.02],[0.72,0.04,0.06],[0.33,-0.19,0.17],[0.07,-0.05,0.2],[0.04,-0.15,-0.08],[0.04,-0.84,-0.24]], lab:[0.4,0.1,0.0]}
};
var bpMeshes=[], bpTex=[], bpShown=null;
Object.keys(BP_ROUTES).forEach(function(id){
  var B=BP_ROUTES[id], col=R[id].color, V=function(a){ return new THREE.Vector3(a[0],a[1],a[2]); };
  // drawn last and on top, so the whole route stays in view through the parts it passes
  function keep(m){ m.userData={region:id,deep:true,bpath:true}; m.visible=false; m.renderOrder=30; m.material.transparent=true; m.material.depthTest=false; m.material.depthWrite=false; R[id].meshes.push(m); brain.add(m); bpMeshes.push(m); pickables.push(m); return m; }
  B.curves=[]; B.tubes=[]; B.dots=[]; B.u=[];
  B.segs.forEach(function(pts,si){
    var c=new THREE.CatmullRomCurve3(pts.map(V),false,'centripetal'), L=c.getLength(); B.curves.push(c);
    // where each control point sits along the tube (0 to 1), for placing blocks
    B.u.push(pts.map(function(a,k){ if(k===0) return 0; var q=V(a), bu=0, bd=1e9; for(var t=0;t<=1.0001;t+=0.004){ var d=c.getPointAt(Math.min(1,t)).distanceToSquared(q); if(d<bd){ bd=d; bu=Math.min(1,t); } } return k===pts.length-1?Math.max(0,bu-0.08):bu; }));
    var tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; tex.repeat.set(Math.max(1,Math.round(L/0.16)),1); bpTex.push(tex);
    var tm=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.55,emissiveMap:tex,roughness:0.5});
    // beyond a block (uCut, measured along the tube) the route turns grey: no signal gets there
    tm.userData.uCut={value:1.01};
    tm.onBeforeCompile=function(sh){ sh.uniforms.uCut=tm.userData.uCut;
      sh.vertexShader=sh.vertexShader.replace('void main() {','varying float vRawU;\nvoid main() {').replace('#include <uv_vertex>','#include <uv_vertex>\n\tvRawU=uv.x;');
      sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uCut;\nvarying float vRawU;\nvoid main() {').replace('#include <dithering_fragment>','#include <dithering_fragment>\n\tif(vRawU>uCut){ float g=dot(gl_FragColor.rgb,vec3(0.3,0.59,0.11)); gl_FragColor.rgb=vec3(0.1+0.25*g); }'); };
    B.tubes.push(keep(new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(16,Math.round(L*70)),0.018,8,false),tm)));
  });
  B.s.forEach(function(q){ var m=keep(new THREE.Mesh(new THREE.SphereGeometry(0.03,16,12),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.5,roughness:0.5}))); m.position.set(q[0],q[1],q[2]);
    // which segment and how far along it each station sits, so it can go grey when cut off
    var bs=0, bu=0, bd=1e9, qv=V(q); B.curves.forEach(function(c,i){ for(var t=0;t<=1.0001;t+=0.01){ var d=c.getPointAt(Math.min(1,t)).distanceToSquared(qv); if(d<bd-1e-9){ bd=d; bs=i; bu=Math.min(1,t); } } });
    m.userData.seg=bs; m.userData.u=bu; m.userData.col=new THREE.Color(col); B.dots.push(m); });
  anchors[id]={p:V(B.lab).add(new THREE.Vector3(0,0.1,0)),n:null}; // just above the route, so the name does not hide it
});
/* ---- the twelve cranial nerves: detailed models on the underside of the brain (both sides; +x is the left)
   Short stumps always show where each nerve leaves the brain. Choosing a nerve draws its whole course to what it
   serves: eyes with their six muscles, the inner ear, the tongue, the neck muscles, the nose and the face. */
var cnGroup=new THREE.Group(); cnGroup.visible=false; brain.add(cnGroup);
var cnMeshes=[], cnOrgans: Record<string, any>={}, cnEyeMus={}, cnShown=null, CN_IDS=['cn_olf','cn_opt','cn_ocul','cn_troch','cn_trig','cn_abd','cn_fac','cn_vest','cn_glos','cn_vag','cn_acc','cn_hypo'];
// fine lengthwise fibres, so the nerves read as bundles rather than plain tubes
var CN_TEX=(function(){ var c=document.createElement('canvas'); c.width=32; c.height=32; var g=c.getContext('2d'); g.fillStyle='#ffffff'; g.fillRect(0,0,32,32);
  for(var i=0;i<32;i++){ g.fillStyle='rgba(60,40,10,'+(0.05+0.12*((i*37)%7)/7)+')'; g.fillRect(0,i,32,1); }
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; })();
var CN_CREAM=new THREE.Color('#f3e6b5');
function cnMat(id){ var c=new THREE.Color(R[id].color).lerp(CN_CREAM,0.35), t=CN_TEX.clone(); t.needsUpdate=true;
  var m=new THREE.MeshStandardMaterial({color:c,map:t,roughness:0.55,metalness:0,emissive:new THREE.Color(R[id].color),emissiveIntensity:0}); m.userData.base=c.clone(); return m; }
// a smooth nerve that narrows along its length (r0 at the start, r1 at the end)
function cnTube(pts,r0,r1,mat,seg?){
  var c=new THREE.CatmullRomCurve3(pts.map(function(a){ return new THREE.Vector3(a[0],a[1],a[2]); }),false,'centripetal'), L=c.getLength(), tub=seg||Math.max(24,Math.round(L*90)), rad=10;
  var g=new THREE.TubeGeometry(c,tub,1,rad,false), p=g.attributes.position, q=new THREE.Vector3(), v=new THREE.Vector3();
  for(var i=0;i<=tub;i++){ c.getPointAt(i/tub,q); var r=r0+(r1-r0)*(i/tub); for(var j=0;j<=rad;j++){ var k=i*(rad+1)+j; v.fromBufferAttribute(p,k).sub(q).multiplyScalar(r); p.setXYZ(k,q.x+v.x,q.y+v.y,q.z+v.z); } }
  g.computeVertexNormals(); if(mat.map) mat.map.repeat.set(Math.max(1,Math.round(L*6)),2);
  var m=new THREE.Mesh(g,mat); m.userData.curve=c; return m;
}
function cnMirror(pts,s){ return pts.map(function(a){ return [a[0]*s,a[1],a[2]]; }); }
function cnAdd(id,mesh,full){ mesh.userData.region=id; mesh.userData.deep=false; /* on the surface: tappable without X-ray */ mesh.userData.cn=true; mesh.userData.full=!!full; cnGroup.add(mesh); R[id].meshes.push(mesh); cnMeshes.push(mesh); pickables.push(mesh); return mesh; }
// nerve paths for the left side: [points, start radius, end radius]; stump: how much of the first path always shows
var CN_PATHS={
  cn_olf:{stump:1, paths:[[[[0.15,-0.25,0.3],[0.11,-0.2,0.45],[0.08,-0.13,0.62],[0.07,-0.09,0.72]],0.012,0.016]]},
  cn_opt:{stump:0.45, paths:[[[[0.38,-0.27,0.84],[0.26,-0.24,0.62],[0.12,-0.21,0.42],[0.03,-0.2,0.31]],0.022,0.018],
      [[[0.03,-0.2,0.29],[0.1,-0.19,0.2],[0.16,-0.15,0.08],[0.2,-0.06,-0.04],[0.21,0.04,-0.12]],0.016,0.013]]},
  cn_ocul:{stump:0.22, paths:[[[[0.035,-0.24,0.12],[0.08,-0.27,0.24],[0.13,-0.25,0.36],[0.24,-0.26,0.52],[0.33,-0.27,0.64]],0.014,0.011]]},
  cn_troch:{stump:0.2, paths:[[[[0.025,-0.29,-0.15],[0.1,-0.3,-0.11],[0.15,-0.27,0.0],[0.15,-0.25,0.14],[0.16,-0.23,0.34],[0.28,-0.22,0.58],[0.33,-0.21,0.66]],0.006,0.006]]},
  cn_trig:{stump:0.5, paths:[[[[0.13,-0.43,0.0],[0.2,-0.41,0.08],[0.27,-0.39,0.17]],0.032,0.03],
      [[[0.27,-0.39,0.17],[0.31,-0.3,0.42],[0.36,-0.18,0.72],[0.36,0.02,0.98],[0.32,0.2,1.08]],0.014,0.007],
      [[[0.28,-0.41,0.19],[0.35,-0.45,0.5],[0.42,-0.45,0.85],[0.45,-0.48,1.04]],0.015,0.008],
      [[[0.28,-0.43,0.17],[0.36,-0.6,0.3],[0.42,-0.8,0.55],[0.36,-0.92,0.85],[0.15,-0.97,1.02]],0.017,0.008],
      [[[0.36,-0.6,0.3],[0.52,-0.62,0.42],[0.6,-0.7,0.55]],0.009,0.006]]},
  cn_abd:{stump:0.18, paths:[[[[0.03,-0.62,0.03],[0.05,-0.52,0.14],[0.07,-0.4,0.2],[0.1,-0.3,0.3],[0.18,-0.27,0.46],[0.3,-0.27,0.6],[0.39,-0.27,0.66]],0.009,0.008]]},
  cn_fac:{stump:0.2, paths:[[[[0.1,-0.6,-0.06],[0.24,-0.57,-0.04],[0.38,-0.55,-0.02],[0.45,-0.52,0.03],[0.5,-0.62,-0.05],[0.51,-0.78,-0.03],[0.58,-0.79,0.2]],0.013,0.011],
      [[[0.58,-0.79,0.2],[0.64,-0.5,0.5],[0.62,-0.18,0.72]],0.008,0.005],[[[0.58,-0.79,0.2],[0.65,-0.55,0.66],[0.6,-0.4,0.92]],0.008,0.005],
      [[[0.58,-0.79,0.2],[0.62,-0.68,0.7],[0.56,-0.62,0.98]],0.008,0.005],[[[0.58,-0.79,0.2],[0.58,-0.9,0.62],[0.48,-0.95,0.92]],0.008,0.005],
      [[[0.58,-0.79,0.2],[0.56,-1.0,0.4],[0.48,-1.2,0.55]],0.008,0.005]]},
  cn_vest:{stump:0.25, paths:[[[[0.11,-0.63,-0.1],[0.25,-0.6,-0.07],[0.38,-0.58,-0.05],[0.44,-0.58,-0.04]],0.015,0.013],
      [[[0.44,-0.58,-0.04],[0.47,-0.6,0.0],[0.49,-0.61,0.02]],0.009,0.007],[[[0.44,-0.58,-0.04],[0.47,-0.55,-0.08],[0.5,-0.53,-0.1]],0.009,0.007]]},
  cn_glos:{stump:0.2, paths:[[[[0.13,-0.73,-0.2],[0.25,-0.76,-0.2],[0.34,-0.8,-0.17],[0.38,-0.9,-0.05],[0.36,-0.98,0.15],[0.22,-1.02,0.45],[0.1,-1.0,0.6]],0.009,0.006],
      [[[0.38,-0.9,-0.05],[0.36,-1.08,0.12],[0.3,-1.22,0.3]],0.006,0.004]]},
  cn_vag:{stump:0.12, paths:[[[[0.13,-0.8,-0.22],[0.25,-0.82,-0.21],[0.34,-0.85,-0.18],[0.35,-1.0,-0.02],[0.31,-1.3,0.14],[0.28,-1.65,0.2],[0.27,-2.0,0.18],[0.26,-2.3,0.12]],0.013,0.011],
      [[[0.34,-1.12,0.06],[0.24,-1.28,0.36],[0.1,-1.36,0.5]],0.006,0.004],[[[0.35,-0.98,-0.04],[0.25,-1.08,0.3],[0.08,-1.1,0.5]],0.005,0.004]]},
  cn_acc:{stump:0.12, paths:[[[[0.13,-0.88,-0.26],[0.25,-0.87,-0.22],[0.34,-0.88,-0.2],[0.42,-0.98,-0.12],[0.47,-1.1,-0.05],[0.46,-1.3,-0.15],[0.45,-1.52,-0.38]],0.011,0.008],
      [[[0.1,-1.45,-0.38],[0.1,-1.25,-0.36],[0.1,-1.07,-0.33],[0.12,-0.93,-0.28],[0.13,-0.88,-0.26]],0.006,0.009],
      [[[0.47,-1.1,-0.05],[0.44,-1.2,0.08]],0.007,0.005]]},
  cn_hypo:{stump:0.18, paths:[[[[0.07,-0.76,-0.06],[0.16,-0.83,-0.12],[0.24,-0.88,-0.13],[0.32,-0.98,0.0],[0.32,-1.1,0.28],[0.22,-1.06,0.5],[0.1,-1.02,0.62]],0.01,0.008]]}
};
// rows of fine rootlets where IX, X, XI and XII leave the medulla
var CN_ROOTS={cn_glos:{at:[0.13,-0.73,-0.2],ys:[-0.7,-0.72,-0.74],x:0.085,z:-0.2},cn_vag:{at:[0.13,-0.8,-0.22],ys:[-0.76,-0.78,-0.8,-0.82,-0.84],x:0.085,z:-0.22},
  cn_acc:{at:[0.13,-0.88,-0.26],ys:[-0.86,-0.88,-0.9],x:0.085,z:-0.27},cn_hypo:{at:[0.07,-0.76,-0.06],ys:[-0.72,-0.74,-0.76,-0.78,-0.8],x:0.04,z:-0.075}};
(function(){
  var E={x:0.42,y:-0.25,z:0.98}, RE=0.15;
  [1,-1].forEach(function(s){
    // ---- nerves and their stumps
    CN_IDS.forEach(function(id){
      var P=CN_PATHS[id], mat=cnMat(id);
      P.paths.forEach(function(pp,pi){
        var pts=cnMirror(pp[0],s), full=cnTube(pts,pp[1],pp[2],mat); cnAdd(id,full,true);
        if(pi===0){ // the stump: the first part of the main path, from the brain outward
          var c=full.userData.curve, n=Math.max(2,Math.round(8*P.stump)), sp=[]; for(var k=0;k<=n;k++){ var q=c.getPointAt(P.stump*k/n); sp.push([q.x,q.y,q.z]); }
          var st=cnTube(sp,pp[1]*1.04,pp[1]*1.04-(pp[1]-pp[2])*P.stump,mat,16); cnAdd(id,st,false);
        }
      });
      var RT=CN_ROOTS[id]; if(RT) RT.ys.forEach(function(y,k){ cnAdd(id,cnTube(cnMirror([[RT.x,y,RT.z],[(RT.x+RT.at[0])/2+0.01,(y+RT.at[1])/2,(RT.z+RT.at[2])/2],RT.at],s),0.0035,0.005,mat,12),false); });
    });
    // trigeminal ganglion, and the olfactory bulb
    var tg=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),cnMat('cn_trig')); tg.scale.set(0.035,0.03,0.06); tg.position.set(0.275*s,-0.4,0.18); tg.rotation.y=0.5*s; cnAdd('cn_trig',tg,false);
    var ob=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),cnMat('cn_olf')); ob.scale.set(0.022,0.016,0.075); ob.position.set(0.07*s,-0.09,0.76); cnAdd('cn_olf',ob,false);
    // ---- the eye and its six muscles (left eye at +x; the nose is toward smaller |x|)
    var eye=new THREE.Group(); eye.position.set(E.x*s,E.y,E.z); cnGroup.add(eye); (cnOrgans.eye=cnOrgans.eye||[]).push(eye);
    eye.add(new THREE.Mesh(new THREE.SphereGeometry(RE,40,28),new THREE.MeshStandardMaterial({color:'#f4f1ea',roughness:0.35})));
    var iris=new THREE.Mesh(new THREE.CircleGeometry(0.058,40),new THREE.MeshStandardMaterial({color:'#4f7fb0',roughness:0.5})); iris.position.z=RE*0.985; eye.add(iris);
    var pup=new THREE.Mesh(new THREE.CircleGeometry(0.024,32),new THREE.MeshBasicMaterial({color:'#0b0b0b'})); pup.position.z=RE*0.99; eye.add(pup);
    var cor=new THREE.Mesh(new THREE.SphereGeometry(0.075,32,20,0,Math.PI*2,0,Math.PI/2.4),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.25,roughness:0.05})); cor.rotation.x=Math.PI/2; cor.position.z=RE*0.82; eye.add(cor);
    var MU=new THREE.MeshStandardMaterial({color:'#c4524a',roughness:0.6,emissive:'#ff3b30',emissiveIntensity:0}), A=[(-0.06)*s,-0.01,-0.38], sx=s;
    function mus(key,pts,r){ var m=cnTube(pts,r,r*0.75,MU.clone(),40); m.material.map=null; eye.add(m); (cnEyeMus[key]=cnEyeMus[key]||[]).push(m); return m; }
    mus('SR',[[A[0],A[1]+0.03,A[2]],[0,RE*0.95,-RE*0.4],[0,RE*0.98,RE*0.15],[0,RE*0.86,RE*0.5]],0.017);
    mus('IR',[[A[0],A[1]-0.03,A[2]],[0,-RE*0.95,-RE*0.4],[0,-RE*0.98,RE*0.15],[0,-RE*0.86,RE*0.5]],0.017);
    mus('MR',[[A[0]-0.02*sx,A[1],A[2]],[-RE*0.95*sx,0,-RE*0.4],[-RE*0.98*sx,0,RE*0.15],[-RE*0.86*sx,0,RE*0.5]],0.017);
    mus('LR',[[A[0]+0.03*sx,A[1],A[2]],[RE*0.95*sx,0,-RE*0.4],[RE*0.98*sx,0,RE*0.15],[RE*0.86*sx,0,RE*0.5]],0.017);
    mus('LPS',[[A[0],A[1]+0.06,A[2]],[0,RE*1.12,-RE*0.3],[0,RE*1.12,RE*0.5],[0,RE*0.95,RE*0.95]],0.011);
    var T=[-RE*0.85*sx,RE*1.05,RE*0.95]; // the trochlea, a pulley near the upper inner corner of the orbit
    mus('SO',[[A[0]-0.03*sx,A[1]+0.04,A[2]],[-RE*0.95*sx,RE*0.75,-RE*0.2],[-RE*0.95*sx,RE*0.95,RE*0.5],T],0.013);
    mus('SO',[T,[-RE*0.2*sx,RE*1.02,RE*0.45],[RE*0.3*sx,RE*0.9,-RE*0.25]],0.006);
    var tro=new THREE.Mesh(new THREE.TorusGeometry(0.012,0.004,10,20),new THREE.MeshStandardMaterial({color:'#e8e2d0'})); tro.position.set(T[0],T[1],T[2]); eye.add(tro);
    mus('IO',[[-RE*0.85*sx,-RE*1.05,RE*0.7],[-RE*0.2*sx,-RE*1.08,RE*0.35],[RE*0.6*sx,-RE*0.75,-RE*0.3]],0.013);
    // ---- the inner ear: cochlea, vestibule and the three semicircular canals
    var ear=new THREE.Group(); ear.position.set(0.52*s,-0.585,-0.03); cnGroup.add(ear); (cnOrgans.ear=cnOrgans.ear||[]).push(ear);
    var BONE=new THREE.MeshStandardMaterial({color:'#f2e9d8',roughness:0.4,transparent:true,opacity:0.92});
    var sp=[]; for(var i=0;i<=120;i++){ var t=i/120, a=t*2.6*Math.PI*2, r=0.052*(1-t*0.72); sp.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,t*0.05)); }
    var coch=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp),240,0.011,10,false),BONE); coch.position.set(-0.01*s,-0.02,0.05); coch.rotation.set(0.4,1.1*s,0); ear.add(coch);
    var ves=new THREE.Mesh(new THREE.SphereGeometry(0.024,20,14),BONE); ves.position.set(0,0.02,-0.04); ear.add(ves);
    [[0,0,0,0.05,-0.04,-0.05],[Math.PI/2,0,0,0.0,0.05,-0.08],[0,Math.PI/2,0.5,-0.04,0.05,-0.07]].forEach(function(c){ var tor=new THREE.Mesh(new THREE.TorusGeometry(0.04,0.006,10,40,Math.PI*1.6),BONE); tor.rotation.set(c[0],c[1]*s,c[2]); tor.position.set(c[3]*s,c[4],c[5]); ear.add(tor); });
    // ---- the neck muscles moved by the accessory nerve
    var NM=new THREE.MeshStandardMaterial({color:'#b5544b',roughness:0.65,transparent:true,opacity:0.88}), neck=[];
    var scm=cnTube([[0.52*s,-0.82,-0.06],[0.45*s,-1.15,0.12],[0.3*s,-1.6,0.4],[0.12*s,-1.95,0.58]],0.04,0.025,NM,60); scm.material.map=null; cnGroup.add(scm); neck.push(scm);
    var trap=cnTube([[0.12*s,-0.95,-0.6],[0.35*s,-1.25,-0.62],[0.62*s,-1.6,-0.5],[0.88*s,-1.85,-0.28]],0.045,0.03,NM,60); cnGroup.add(trap); neck.push(trap);
    cnOrgans.neck=(cnOrgans.neck||[]).concat(neck);
  });
  // ---- the tongue (one, in the middle)
  var tongue=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),new THREE.MeshStandardMaterial({color:'#e58a8a',roughness:0.6})); tongue.scale.set(0.17,0.075,0.3); tongue.position.set(0,-1.02,0.74); cnGroup.add(tongue); cnOrgans.tongue=[tongue];
  // ---- the nose: the thin cribriform plate the smell fibres pass through, and the smell lining below it
  var plate=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.008,0.24),new THREE.MeshStandardMaterial({color:'#efe6d2',transparent:true,opacity:0.55,roughness:0.5})); plate.position.set(0,-0.14,0.8); cnGroup.add(plate);
  var nose=([plate] as any[]);
  [1,-1].forEach(function(s){ var lin=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),new THREE.MeshStandardMaterial({color:'#e7a3a0',roughness:0.6})); lin.scale.set(0.012,0.04,0.12); lin.position.set(0.035*s,-0.26,0.8); cnGroup.add(lin); nose.push(lin);
    for(var k=0;k<7;k++){ var z=0.71+k*0.03, f=cnTube([[0.065*s,-0.1,z],[0.05*s,-0.17,z+0.005],[0.04*s,-0.24,z]],0.0035,0.0025,cnMat('cn_olf'),12); cnAdd('cn_olf',f,true); } });
  cnOrgans.nose=nose;
  // name positions: on the left-side course, just out from the brain
  CN_IDS.forEach(function(id){ var c=(null as any); cnMeshes.forEach(function(m){ if(!c && m.userData.region===id && m.userData.full && m.userData.curve) c=m.userData.curve; }); var q=c.getPointAt(id==='cn_vag'||id==='cn_acc'?0.55:0.45); anchors[id]={p:q.clone(),n:null}; });
  anchors.cn_all={p:new THREE.Vector3(0,-0.45,0.35),n:null};
})();
// which organs each nerve reaches, and which eye muscles it moves
var CN_ORG={cn_olf:['nose'],cn_opt:['eye'],cn_ocul:['eye'],cn_troch:['eye'],cn_trig:['eye'],cn_abd:['eye'],cn_fac:['ear','tongue'],cn_vest:['ear'],cn_glos:['tongue'],cn_vag:[],cn_acc:['neck'],cn_hypo:['tongue'],cn_all:['eye','ear','tongue','neck','nose']};
var CN_MUS={cn_ocul:['SR','IR','MR','IO','LPS'],cn_troch:['SO'],cn_abd:['LR']};
function cnSync(){
  var on=(mode==='brain' && selected && R[selected] && R[selected].kind==='cnerve')?selected:null, changed=on!==cnShown;
  cnShown=on; cnGroup.visible=(mode==='brain');
  cnMeshes.forEach(function(m){ var id=m.userData.region, mine=on && (on==='cn_all' || on===id);
    m.visible=mode==='brain' && (m.userData.full?!!mine:true); // hidden meshes outside the Brain view, so they cannot be tapped there
    var mt=m.material; if(!mt.userData.base) return;
    mt.color.copy(mt.userData.base); if(on && !mine) mt.color.multiplyScalar(0.45);
    mt.emissiveIntensity=(mine && on!=='cn_all')?0.22:0; });
  var orgs=on?CN_ORG[on]:[]; Object.keys(cnOrgans).forEach(function(k){ cnOrgans[k].forEach(function(o){ o.visible=orgs.indexOf(k)>=0; }); });
  var mus=on?(CN_MUS[on]||[]):[]; Object.keys(cnEyeMus).forEach(function(k){ cnEyeMus[k].forEach(function(m){ var lit=mus.indexOf(k)>=0; m.material.emissiveIntensity=lit?0.45:0; m.material.color.set(lit?'#ff6a55':'#c4524a'); }); });
  if(changed) applyVisibility(); // the blood vessels step aside while a cranial nerve is shown
}
// the journey of the cerebrospinal fluid, shown in the panel of each fluid space
var FLUID_ROUTE=[
  ['choroid','It is made by the choroid plexus, mostly in the two lateral ventricles.'],
  ['lat_vent','It fills the lateral ventricles, then leaves each one through a small opening, the interventricular foramen.'],
  ['third_vent','It collects in the thin third ventricle on the midline.'],
  ['aqueduct','It runs down the narrow cerebral aqueduct, through the midbrain.'],
  ['fourth_vent','It reaches the fourth ventricle and leaves through its three small openings.'],
  ['arachnoid','It spreads over the brain and around the spinal cord, in the space under the arachnoid.'],
  ['veins','It soaks back into the blood through small tufts, called arachnoid granulations, in the large vein along the top of the head.']];
function fluidTree(tree,r){
  tree.hidden=false;
  var h=document.createElement('h3'); h.textContent='How the fluid flows'; tree.appendChild(h);
  var ol=document.createElement('ol'); ol.className='steps';
  FLUID_ROUTE.forEach(function(st){
    var li=document.createElement('li'), c=R[st[0]]; li.appendChild(document.createTextNode(st[1]+' '));
    if(st[0]===r.id) li.style.fontWeight='700';
    else { var b=document.createElement('button'); b.type='button'; b.className='chip'; b.style.setProperty('--c',c.color); b.innerHTML='<i class="dot"></i>'; b.appendChild(document.createTextNode(c.short));
      b.addEventListener('click',function(){ select(st[0]); }); li.appendChild(b); }
    ol.appendChild(li);
  });
  tree.appendChild(ol);
  var p=document.createElement('p'); p.className='dmg';
  p.textContent='An adult has about 150 milliliters of this fluid, roughly two-thirds of a cup, and makes about half a liter a day, so it is renewed three to four times a day. The moving dots show its path. During deep sleep more of it seems to flow through the brain tissue, which may help wash away waste.';
  tree.appendChild(p);
}
function cnFillTree(tree,r){
  tree.hidden=false;
  var t=document.createElement('h3'); t.textContent='How doctors test it'; tree.appendChild(t);
  var tp=document.createElement('p'); tp.className='dmg'; tp.textContent=r.test; tree.appendChild(tp);
  var ids=r.id==='cn_all'?CN_IDS:[];
  if(r.id!=='cn_all'){ var lv={cn_olf:null,cn_opt:null,cn_ocul:'midbrain',cn_troch:'midbrain',cn_trig:'pons',cn_abd:'pons',cn_fac:'pons',cn_vest:'pons',cn_glos:'medulla',cn_vag:'medulla',cn_acc:'medulla',cn_hypo:'medulla'}[r.id]; if(lv) ids=[lv]; }
  if(!ids.length) return;
  var h=document.createElement('h3'); h.textContent=r.id==='cn_all'?'The twelve nerves':'Leaves the brain from'; tree.appendChild(h);
  var kd=document.createElement('div'); kd.className='kids';
  ids.forEach(function(cid){ var c=R[cid], kb=document.createElement('button'); kb.className='chip'; kb.type='button'; kb.style.setProperty('--c',c.color); kb.innerHTML='<i class="dot"></i>'; kb.appendChild(document.createTextNode(c.short)); kb.addEventListener('click',function(){ select(cid); }); kd.appendChild(kb); });
  tree.appendChild(kd);
}

/* ---- what if it is damaged? Places along each pathway where damage really happens, and what follows.
   at: [segment, control point] where the signal is blocked; cuts: extra blocks for damage that stops more than one route. */
var BP_DAMAGE={
  bp_motor:[
    {name:'Motor cortex',at:[0,0],txt:'A stroke in the left motor cortex weakens the right side of the body. Because the motor cortex is laid out like a map of the body, a small injury may weaken only the face, the arm or the leg.'},
    {name:'Internal capsule',at:[0,2],txt:'Here the fibers for the face, arm and leg are packed tightly together, so even a small stroke can weaken the whole right side of the body. This is called hemiparesis.'},
    {name:'Pons, before the crossing',at:[0,4],txt:'The fibers have not crossed yet, so damage on the left side of the pons still weakens the right side of the body.'},
    {name:'Spinal cord, after the crossing',at:[0,7],txt:'After crossing in the medulla, the fibers run down the right side of the spinal cord. Damage here weakens the right side of the body below that level, on the same side as the injury.'}],
  bp_touch:[
    {name:'Back of the spinal cord',at:[0,0],txt:'The fibers have not crossed yet, so damage to the right back column of the spinal cord takes away fine touch, vibration and position sense on the right side of the body below that level. With eyes closed, the person may not know where that foot is.'},
    {name:'Brainstem, after the crossing',at:[0,4],txt:'Once the fibers have crossed in the medulla, damage on the left side of the brainstem dulls touch and position sense on the right side of the body.'},
    {name:'Thalamus',at:[0,6],txt:'A small stroke in the left thalamus can cause numbness over the whole right side of the body. Weeks later, some people develop a constant burning pain there (thalamic pain syndrome).'},
    {name:'Sensory cortex',at:[0,7],txt:'Damage to the left sensory cortex dulls touch on the right side. The person may not recognize an object in their hand by feel alone, or be able to tell exactly where they were touched.'}],
  bp_pain:[
    {name:'Spinal cord',at:[0,0],txt:'These fibers have already crossed in the spinal cord, so damage to the left side of the cord takes away pain and temperature on the right side of the body below the injury. A person could then be burned on that side without feeling it.'},
    {name:'Thalamus',at:[0,4],txt:'Damage to the left thalamus can take away pain and temperature feeling on the right side of the body. Later, some people develop a constant burning pain on that side (thalamic pain syndrome).'},
    {name:'Branch to the sensory cortex',at:[1,1],txt:'Without this branch it is harder to tell exactly where the pain is and how strong it is, even though it still feels unpleasant.'},
    {name:'Branch to the cingulate cortex',at:[3,1],txt:'Damage to the anterior cingulate cortex can leave a person able to say where a pain is and how strong it is, yet much less bothered by it.'}],
  bp_memory:[
    {name:'Hippocampus',at:[0,0],txt:'When the hippocampus is damaged on both sides, it becomes very hard to form new lasting memories, as with patient H.M. Memories from long before, and skills like riding a bike, mostly remain.'},
    {name:'Fornix',at:[0,3],txt:'Damage to the fornix, for example during surgery deep in the brain, can cause serious trouble forming new memories, because the hippocampus can no longer reach the rest of the loop.'},
    {name:'Mammillary bodies',at:[1,0],txt:'In Korsakoff syndrome, a severe lack of vitamin B1 (thiamine) damages the mammillary bodies and the thalamus. People struggle to form new memories and may fill the gaps with made-up memories they truly believe (confabulation).'}],
  bp_reward:[
    {name:'Ventral tegmental area',at:[0,0],cuts:[[1,0]],txt:'If these dopamine cells are damaged, motivation drops. A person may lose interest in things they used to enjoy and find it hard to get started on anything. This is called apathy.'},
    {name:'Branch to the nucleus accumbens',at:[0,1],txt:'Without this branch it is harder to feel drawn toward rewards and to learn which choices pay off.'},
    {name:'Branch to the prefrontal cortex',at:[1,2],txt:'With too little dopamine reaching the prefrontal cortex, it becomes harder to focus, plan ahead and hold information in mind.'}],
  bp_bg:[
    {name:'Substantia nigra',at:[0,0],txt:'This is what happens in Parkinson’s disease. As the dopamine cells die, movements become slow and small and are hard to start, and a tremor at rest is common.'},
    {name:'Striatum',at:[1,0],cuts:[[3,3]],txt:'In Huntington’s disease, nerve cells in the striatum are lost. The brake on unwanted movements weakens, causing sudden, jerky, dance-like movements called chorea.'},
    {name:'Globus pallidus',at:[1,1],txt:'Damage to the globus pallidus, for example from carbon monoxide poisoning, can make movements stiff and slow, much like Parkinson’s disease.'}],
  bp_language:[
    {name:'Wernicke’s area',at:[0,1],txt:'Wernicke’s aphasia: speech flows easily but makes little sense, and the person has great trouble understanding what others say. They are often unaware of the problem.'},
    {name:'Arcuate fasciculus',at:[0,3],txt:'Conduction aphasia: understanding and everyday speech are fairly good, but repeating what someone has just said is very hard.'},
    {name:'Broca’s area',at:[0,5],txt:'Broca’s aphasia: the person understands well but speaks slowly and with great effort, in short phrases, and knows exactly what they want to say.'},
    {name:'Motor cortex (face)',at:[0,6],txt:'Damage to the face area of the motor cortex weakens the lips and tongue, so speech sounds slurred (dysarthria), even though the words and grammar are all correct.'}],
  bp_fear:[
    {name:'Fast route',at:[0,1],txt:'With only the fast route cut, the slower route through the cortex still reaches the amygdala, so the body still reacts to danger, just a little later.'},
    {name:'Amygdala',at:[2,0],cuts:[[3,0]],txt:'With damage to both amygdalae, people may not feel fear in the usual way and can walk toward real danger without alarm. They can still understand that something is dangerous.'},
    {name:'Hypothalamus to pituitary',at:[2,3],txt:'With this link cut, the hormone part of the stress response, which releases cortisol, cannot be switched on properly, though the heart still speeds up.'},
    {name:'Periaqueductal grey',at:[3,2],txt:'In animal studies, damage to the periaqueductal grey in the midbrain stops the freezing response to danger, even though the threat is still noticed.'}]
};
var bpCut=-1, bpTapPt=null, bpMarker=null;
// signals reach a segment only if something upstream still flows into its start
function bpShade(){
  var id=bpShown, B=id && BP_ROUTES[id]; if(!B) return;
  var key=function(p){ return p.x.toFixed(3)+','+p.y.toFixed(3)+','+p.z.toFixed(3); };
  var cut={}, site=bpCut>=0?BP_DAMAGE[id][bpCut]:null;
  if(site) [site.at].concat(site.cuts||[]).forEach(function(c){ var u=B.u[c[0]][c[1]]; cut[c[0]]=Math.min(cut[c[0]]==null?1:cut[c[0]],u); });
  var starts=B.curves.map(function(c){ return key(c.getPoint(0)); }), ends=B.curves.map(function(c){ return key(c.getPoint(1)); }), fed={};
  starts.forEach(function(k){ if(ends.indexOf(k)<0) fed[k]=1; });
  for(var pass=0;pass<B.curves.length+1;pass++) B.curves.forEach(function(c,i){ if(fed[starts[i]] && cut[i]==null) fed[ends[i]]=1; });
  B.tubes.forEach(function(m,i){ m.material.userData.uCut.value=!fed[starts[i]]?-0.01:(cut[i]!=null?cut[i]:1.01); });
  B.dots.forEach(function(d){ var i=d.userData.seg, on=!!fed[starts[i]] && (cut[i]==null || d.userData.u<=cut[i]+1e-4), c=d.userData.col;
    d.material.color.copy(on?c:new THREE.Color(0.32,0.32,0.36)); d.material.emissive.copy(on?c:new THREE.Color(0,0,0)); });
  if(bpMarker){ bpMarker.visible=!!site; if(site) bpMarker.position.copy(B.curves[site.at[0]].getPointAt(B.u[site.at[0]][site.at[1]])); }
  var out=$('#bpOut'); if(out){ out.hidden=!site; out.innerHTML=''; if(site){ var b=document.createElement('b'); b.textContent='Blocked at: '+site.name; out.appendChild(b); var pp=document.createElement('p'); pp.textContent=site.txt; out.appendChild(pp); } }
  Array.prototype.forEach.call(document.querySelectorAll('.bp-sites .chip'),function(b,i){ b.setAttribute('aria-pressed',i===bpCut?'true':'false'); });
  kick(600);
}
function bpSetCut(i){ bpCut=i; bpShade(); }
function bpTap(pt){
  var B=BP_ROUTES[bpShown], S=BP_DAMAGE[bpShown], best=-1, bd=1e9;
  S.forEach(function(s,i){ var d=B.curves[s.at[0]].getPointAt(B.u[s.at[0]][s.at[1]]).distanceTo(pt); if(d<bd){ bd=d; best=i; } });
  bpSetCut(best===bpCut?-1:best);
}
function bpDamageUI(tree,id){
  var S=BP_DAMAGE[id]; if(!S) return;
  var old=tree.querySelector('.bp-damage'); if(old) old.remove();
  var wrap=document.createElement('div'); wrap.className='bp-damage'; tree.appendChild(wrap); tree=wrap;
  var hh=document.createElement('h3'); hh.textContent='What if it is damaged?'; tree.appendChild(hh);
  var hp=document.createElement('p'); hp.className='bp-hint'; hp.textContent='Choose a place, or tap the glowing route, to block the signal there. The part of the pathway it can no longer reach turns grey.'; tree.appendChild(hp);
  var kd=document.createElement('div'); kd.className='kids bp-sites';
  S.forEach(function(st,i){ var b=document.createElement('button'); b.className='chip'; b.type='button'; b.textContent=st.name; b.setAttribute('aria-pressed',(bpShown===id && bpCut===i)?'true':'false');
    b.addEventListener('click',function(){ bpSetCut(bpCut===i?-1:i); }); kd.appendChild(b); });
  tree.appendChild(kd);
  var out=document.createElement('div'); out.className='bp-out'; out.id='bpOut'; out.setAttribute('role','status'); out.hidden=true; tree.appendChild(out);
  if(bpShown===id && bpCut>=0) setTimeout(bpShade,0);
}
bpMarker=new THREE.Mesh(new THREE.SphereGeometry(0.042,20,14),new THREE.MeshStandardMaterial({color:'#ff2d2d',emissive:'#ff2d2d',emissiveIntensity:0.7,transparent:true,depthTest:false,depthWrite:false}));
bpMarker.renderOrder=32; bpMarker.visible=false; bpMarker.userData={}; brain.add(bpMarker);
// show only the chosen pathway, and only in the Brain view
function bpSync(){
  var on=(mode==='brain' && selected && R[selected] && R[selected].kind==='bpath')?selected:null;
  if(on===bpShown) return; bpShown=on;
  bpMeshes.forEach(function(m){ m.visible=(m.userData.region===on); });
  if(bpCut>=0 || !on){ var was=bpShown; bpCut=-1; Object.keys(BP_ROUTES).forEach(function(k){ bpShown=k; bpShade(); }); bpShown=was; }
  if(bpMarker) bpMarker.visible=false;
  applyVisibility(); // the blood vessels step aside while a pathway is shown
}

/* ---------------------------------------------------------------- UI build */
var chipEls={}, labelEls={}, lastGrp=null;
REGIONS.forEach(function(r,i){
  var grp=r.group||(r.kind==='cortex'?'Outer surface':(r.kind==='mesh'?'Base of the brain':(r.kind==='vessel'?'Blood vessels':'Inside (X-ray)')));
  if(grp!==lastGrp){ lastGrp=grp; var sp=document.createElement('span'); sp.className='sep'; sp.dataset.mode=r.mode||'brain'; sp.textContent=grp; chipsEl.appendChild(sp); }
  var b=document.createElement('button'); b.className='chip'+((r.kind==='deep'||r.inner)?' deep':''); b.style.setProperty('--c',r.color);
  b.innerHTML='<i class="dot"></i>'; b.appendChild(document.createTextNode(r.short));
  b.addEventListener('click',function(){ select(r.id); });
  b.dataset.mode=r.mode||'brain'; b.dataset.id=r.id; chipsEl.appendChild(b); chipEls[r.id]=b;
  var l=document.createElement('button'); l.className='label'; l.style.setProperty('--c',r.color);
  l.innerHTML='<i class="dot"></i>'; l.appendChild(document.createTextNode(r.short));
  l.addEventListener('click',function(){ select(r.id); });
  labelsEl.appendChild(l); labelEls[r.id]=l;
});

/* ---------------------------------------------------------------- state */
var selected=null, hovered=null, xray=false, xrayT=0, showLabels=true, autoSpin=false;
var W=1,H=1,fitDist=5,topUI=100;
var DEF={az:20*Math.PI/180, el:14*Math.PI/180};
var cur: Record<string, any>={az:DEF.az,el:DEF.el,zoom:1,ox:0,oy:0,pm:1};
var tgt: Record<string, any>={az:DEF.az,el:DEF.el,zoom:1,ox:0,oy:0,pm:1};
cur.fit=5; tgt.fit=5; var mode='brain', fitInit=false, DEFN={az:70*Math.PI/180,el:6*Math.PI/180};

function applyColors(){
  var st=CORTEX_IDS.map(function(id){
    var s='normal';
    if(selected) s=(id===selected)?'sel':'dim';
    if(hovered===id) s=(selected===id)?'sel':'hov';
    return stateColors[id][s];
  });
  cortexMeshes.forEach(function(m){
    var col=m.geometry.attributes.color, fr=m.userData.faceReg, vr=m.userData.vReg, v2=m.userData.vReg2, vm=m.userData.vMix, fu=m.userData.fUni, a=col.array;
    for(var f=0;f<fr.length;f++){ if(fu[f]){ var cq=st[vr[f*3]], o=f*9; a[o]=a[o+3]=a[o+6]=cq[0]; a[o+1]=a[o+4]=a[o+7]=cq[1]; a[o+2]=a[o+5]=a[o+8]=cq[2]; } else for(var kq=0,o=f*9;kq<3;kq++,o+=3){ var cr=cCol(st,vr,v2,vm,f*3+kq); a[o]=cr[0]; a[o+1]=cr[1]; a[o+2]=cr[2]; } }
    col.needsUpdate=true;
  });
  REGIONS.forEach(function(r){
    if(r.kind==='cortex' || r.kind==='section' || r.kind==='bpath' || r.kind==='cnerve' || (mode==='sections' && r.mode==='nerves')) return;
    var s='normal'; if(selected) s=(r.id===selected)?'sel':'dim'; if(hovered===r.id) s=(selected===r.id)?'sel':'hov';
    r._vs=s; var c=stateColors[r.id][s], k=(s==='sel')?0.3:(s==='hov'?0.12:0);
    var seen=[];
    r.meshes.forEach(function(m){ if(m.userData.keep){ m.material.emissive.setRGB(0,0,0); return; }
      if(seen.indexOf(m.material)>=0) return; seen.push(m.material);
      m.material.color.setRGB(c[0],c[1],c[2]); m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k);
    });
  });
}
function applySectionColors(){
  var sel=(selected && R[selected].kind==='section')?selected:null;
  var hov=(hovered && R[hovered] && R[hovered].kind==='section')?hovered:null;
  Object.keys(SECTION_OF).forEach(function(nid){
    var prim=SECTION_OF[nid], col, sk, dir=1, inS=false;
    if(sel){
      inS=SECTION_MEMBERS[sel].indexOf(nid)>=0;
      col=inS?stateColors[sel].sel:stateColors[prim].dim; sk=inS?1:0;
      if(sel==='sec_sensory') dir=-1;
    } else {
      col=stateColors[prim].normal; sk=0.7;
      if(hov && SECTION_MEMBERS[hov].indexOf(nid)>=0){ col=stateColors[hov].hov; sk=1; }
    }
    var gk=inS?0.25:0;
    R[nid].meshes.forEach(function(m){
      m.material.color.setRGB(col[0],col[1],col[2]); m.material.emissive.setRGB(col[0]*gk,col[1]*gk,col[2]*gk);
      m.userData.sk=sk; m.userData.dir=dir; m.userData.inSel=inS;
    });
  });
}
// the blood vessels step aside while a fluid space is chosen, so its shape and the moving fluid are easy to see
var fluidShown=false;
function fluidSync(){ var on=!!(mode==='brain' && selected && R[selected] && R[selected].fluid); if(on!==fluidShown){ fluidShown=on; applyVisibility(); } }
function refreshUI(){
  bpSync(); cnSync(); fluidSync();
  if(mode==='spine' || mode==='senses' || mode==='think' || mode==='hw' || mode==='sleep' || mode==='mind') applyVisibility();
  updateDD(); applyColors(); menOpacity(); updateLayerCard();
  REGIONS.forEach(function(r){
    chipEls[r.id].classList.toggle('sel',mode==='diseases'?(r.id===curDisease):(selected===r.id));
    labelEls[r.id].classList.toggle('sel',selected===r.id);
  });
}

var SIDE_Q='(min-width:820px), (min-width:600px) and (max-height:520px)';
function sideLayout(){ return window.matchMedia?window.matchMedia(SIDE_Q).matches:W>=820; }
function updateViewTargets(){
  var desktop=sideLayout(), open=panel.classList.contains('open');
  var dbh=(mode==='diseases' && dbar && !dbar.hidden)?dbar.offsetHeight+20:((mode==='sleep' && slbar && !slbar.hidden)?slbar.offsetHeight+20:((mode==='mind' && csbar && !csbar.hidden)?csbar.offsetHeight+20:0));
  var right=(desktop&&open)?W-384:W;
  var bottom=(!desktop&&open)?H-panel.offsetHeight-dbh:H-dbh;
  var cx=right/2, cy=(topUI+bottom)/2;
  tgt.ox=W/2-cx; tgt.oy=H/2-cy;
  tgt.pm=open?(desktop?1.12:1.2):1;
}
// @ts-expect-error -- deliberately wraps the applyColors function declared above
var _applyColors=applyColors; applyColors=function(){ if(mode==='diseases'){ applyDiseaseColors(); return; } if(mode==='senses'){ applySenseColors(); return; } if(mode==='think'){ applyThinkColors(); return; } if(mode==='hw'){ applyHWColors(); return; } if(mode==='sleep'){ applySleepColors(); return; } if(mode==='mind'){ applyMindColors(); return; } _applyColors(); if(mode==='sections') applySectionColors(); if(mode==='spine'){ pathTubes.forEach(function(m){ m.material.emissive.set(R[m.userData.region].color); }); applySpineHighlight(); } };
function measureLabels(){ REGIONS.forEach(function(r){ labelEls[r.id]._w=labelEls[r.id].offsetWidth; }); }
function layout(){
  if(typeof kick==='function') kick(1200);
  W=Math.max(1,app.clientWidth); H=Math.max(1,app.clientHeight);
  renderer.setSize(W,H,false);
  camera.aspect=W/H;
  topUI=topEl.offsetHeight; measureLabels();
  if(dbar && !dbar.hidden) app.style.setProperty('--dbh',dbar.offsetHeight+'px');
  if(slbar && !slbar.hidden){ app.style.setProperty('--dbh',slbar.offsetHeight+'px'); if(slBuilt){ slDrawHyp(); slEegKey=''; } }
  if(csbar && !csbar.hidden){ app.style.setProperty('--dbh',csbar.offsetHeight+'px'); if(csBuilt){ csDrawMap(); csWaveKey=''; csDrawWave(); } }
  app.style.setProperty('--topui',topUI+'px');
  var availH=Math.max(120,H-topUI-8);
  fitDist=3.5*H/Math.min(W,availH);
  var fitBody=Math.max(4.4*H/(0.728*availH),2.0*H/(0.728*W));
  tgt.fit=mode==='spine'?spineFit(availH):(bodyView()?fitBody:(mode==='senses'?fitDist*1.35:(mode==='think'?Math.max(fitDist*TH_FIT[tView],(tView==='cerebellum'?5.8:2.2)*H/(0.728*W)):(mode==='hw'?Math.max(fitDist*HW_FIT[hView],HW_PW[hView]*H/(0.728*W)):fitDist))));
  if(!fitInit){ cur.fit=tgt.fit; fitInit=true; }
  updateViewTargets();
  if(ddMenu && !ddMenu.hidden) placeDD();
}
if(window.ResizeObserver){ var ro=new ResizeObserver(layout); ro.observe(app); ro.observe(topEl); ro.observe($('#dbar')); ro.observe($('#slbar')); ro.observe($('#csbar')); } else { window.addEventListener('resize',layout); }

function setXray(on){
  if(on && cutOn) setCut(false,true);
  xray=on; $('#bXray').setAttribute('aria-pressed',on?'true':'false');
  if(!on && selected && (R[selected].kind==='deep' || R[selected].kind==='bpath')) select(null);
  if(!on && mode==='think' && selected && R[selected].inner) select(null);
}
function setVessels(on){
  vesselsOn=on; $('#bVessels').setAttribute('aria-pressed',on?'true':'false'); $('#bFlow').classList.toggle('off',!on);
  vesselMeshes.forEach(function(m){ m.visible=on && !bpShown && !cnShown && !fluidShown; });
  if(!on && selected && R[selected].kind==='vessel') select(null);
  if(!on && hovered && R[hovered].kind==='vessel') setHover(null);
}
function setFlow(on){
  flowOn=on; $('#bFlow').setAttribute('aria-pressed',on?'true':'false');
  vesselMeshes.forEach(function(m){ m.material.emissiveMap=on?m.userData.tex:null; m.material.needsUpdate=true; });
}
function setSignals(on){
  signalsOn=on; $('#bSignals').setAttribute('aria-pressed',on?'true':'false');
  nerveTubes.forEach(function(m){ m.material.emissiveMap=on?m.userData.tex:null; m.material.needsUpdate=true; });
}
function applyModeChips(){
  Array.prototype.forEach.call(chipsEl.querySelectorAll('[data-mode]'),function(el){ el.hidden=(el.dataset.mode!==mode); });
}
function setMode(m){
  if(m===mode) return;
  if(cutOn) setCut(false);
  setHover(null); // before leaving: a hover would otherwise re-apply the old mode's colors after its clean-up
  if(mode==='diseases') leaveDiseases(); else select(null);
  if(mode==='senses') leaveSenses();
  if(mode==='think') leaveThink();
  if(mode==='hw') leaveHW();
  if(mode==='sleep') leaveSleep();
  if(mode==='mind') leaveMind();
  setHover(null); tip.style.opacity=0; dismissHint(); closeDD();
  mode=m;
  app.classList.toggle('mode-nerves',m!=='brain'); app.classList.toggle('mode-diseases',m==='diseases'); app.classList.toggle('mode-spine',m==='spine'); app.classList.toggle('mode-senses',m==='senses'); app.classList.toggle('mode-think',m==='think'); app.classList.toggle('mode-hw',m==='hw'); app.classList.toggle('mode-sleep',m==='sleep'); app.classList.toggle('mode-mind',m==='mind');
  [['mBrain','brain'],['mNerves','nerves'],['mSpine','spine'],['mSections','sections'],['mDiseases','diseases'],['mSenses','senses'],['mThink','think'],['mHW','hw'],['mSleep','sleep'],['mMind','mind']].forEach(function(t){
    var e=$('#'+t[0]), on=(t[1]===m); e.classList.toggle('on',on); e.setAttribute('aria-selected',on?'true':'false');
    if(on && e.scrollIntoView) e.scrollIntoView({block:'nearest',inline:'nearest'});
  });
  if(m!=='brain') layerCollapsed=true;
  if(m==='spine') buildSpine();
  if(m==='senses') enterSenses();
  if(m==='think') enterThink();
  if(m==='hw') enterHW();
  if(m==='sleep') enterSleep();
  if(m==='mind') enterMind();
  applyVisibility(); applyModeChips();
  if(m==='diseases') enterDiseases();
  refreshUI(); resetView(); layout();
  if(m==='senses' && sideLayout()) select('se_all');
  if(m==='think' && sideLayout()) select(TH_OVER[tView]);
  if(m==='hw' && sideLayout()) select(HW_OVER[hView]);
  if(m==='sleep' && sideLayout()) select(SL_OVER[slv]);
  if(m==='mind' && sideLayout()) select(CS_OVER[csv]);
}
function setSpin(on){ autoSpin=on; $('#bSpin').setAttribute('aria-pressed',on?'true':'false'); }
function setLabels(on){ showLabels=on; $('#bLabels').setAttribute('aria-pressed',on?'true':'false'); }

/* ---- wonder cards: one detail of each part's design, with a verse from the King James Bible (each checked word for word) */
var WONDER={
 prefrontal:["Your prefrontal cortex is one of the last parts of the brain to finish maturing, still developing into your mid-twenties as self-control and judgment grow.", "Proverbs 4:7", "Wisdom is the principal thing; therefore get wisdom: and with all thy getting get understanding."],
 premotor:["Before you reach for a cup, your premotor cortex is already planning the movement, so the action comes out smooth instead of jerky.", "Psalm 90:17", "And let the beauty of the LORD our God be upon us: and establish thou the work of our hands upon us; yea, the work of our hands establish thou it."],
 motor:["Your hands and lips take up a large share of the motor cortex, far more than your back or legs, because they need such fine control.", "Colossians 3:23", "And whatsoever ye do, do it heartily, as to the Lord, and not unto men;"],
 sensory:["Your fingertips are so sensitive that you can feel a ridge on a surface far finer than a human hair.", "1 John 1:1", "That which was from the beginning, which we have heard, which we have seen with our eyes, which we have looked upon, and our hands have handled, of the Word of life;"],
 parietal:["The parietal lobe keeps a map of the space around you, which lets you reach for something without looking at your hand.", "Psalm 139:3", "Thou compassest my path and my lying down, and art acquainted with all my ways."],
 occipital:["The image on the back of each eye is upside down and split between two eyes, yet the occipital lobe and its neighbors turn it into one steady, upright world.", "Psalm 19:1", "The heavens declare the glory of God; and the firmament sheweth his handywork."],
 temporal:["The temporal lobe can recognize a familiar face in a fraction of a second, even in poor light or from a new angle.", "Numbers 6:25", "The LORD make his face shine upon thee, and be gracious unto thee:"],
 auditory:["Your auditory cortex is laid out like a piano keyboard, with low and high pitches arranged in order across it.", "Psalm 98:4", "Make a joyful noise unto the LORD, all the earth: make a loud noise, and rejoice, and sing praise."],
 broca:["When you speak, Broca’s area helps coordinate about 100 muscles in your lips, tongue, jaw, throat and chest.", "Psalm 19:14", "Let the words of my mouth, and the meditation of my heart, be acceptable in thy sight, O LORD, my strength, and my redeemer."],
 wernicke:["You often understand a spoken word before the speaker has finished it, because Wernicke’s area and its neighbors start predicting meaning from the first sounds.", "James 1:19", "Wherefore, my beloved brethren, let every man be swift to hear, slow to speak, slow to wrath:"],
 cerebellum:["Every movement you make is quietly corrected by the cerebellum, which compares what you meant to do with what actually happened, many times a second.", "Psalm 18:36", "Thou hast enlarged my steps under me, that my feet did not slip."],
 midbrain:["A reflex center in the midbrain turns your eyes and head toward a sudden flash or sound before you even decide to look.", "Proverbs 4:25", "Let thine eyes look right on, and let thine eyelids look straight before thee."],
 pons:["The pons helps time each breath so it flows smoothly from breathing in to breathing out, all night long while you sleep.", "Job 33:4", "The Spirit of God hath made me, and the breath of the Almighty hath given me life."],
 medulla:["Without a single thought from you, the medulla drives your breathing, about 20,000 breaths a day, and adjusts your heart rate to what your body needs.", "Job 12:10", "In whose hand is the soul of every living thing, and the breath of all mankind."],
 thalamus:["Every sense except smell passes through the thalamus, which works like a gatekeeper: it lets through what matters and quiets the rest.", "Psalm 101:3", "I will set no wicked thing before mine eyes: I hate the work of them that turn aside; it shall not cleave to me."],
 hypothalamus:["About the size of an almond, the hypothalamus keeps your body close to 37 °C (98.6 °F), whether you are out in the snow or the summer heat.", "Genesis 8:22", "While the earth remaineth, seedtime and harvest, and cold and heat, and summer and winter, and day and night shall not cease."],
 pituitary:["The pea-sized pituitary gland sends out hormones that guide growth, energy and much more, which is why it is often called the master gland.", "Luke 2:52", "And Jesus increased in wisdom and stature, and in favour with God and man."],
 basal:["Practice hands a skill over to the basal ganglia, so that tying your shoes or riding a bike becomes smooth and automatic.", "Isaiah 28:10", "For precept must be upon precept, precept upon precept; line upon line, line upon line; here a little, and there a little:"],
 lat_vent:["The fluid holds the brain up: floating in it, a brain of about 1.4 kilograms weighs only about 25 to 50 grams, so it is not crushed by its own weight.", "Psalm 46:4", "There is a river, the streams whereof shall make glad the city of God, the holy place of the tabernacles of the most High."],
 third_vent:["The walls of the third ventricle include the hypothalamus, which watches the blood and the fluid and helps keep your temperature, hunger and thirst in balance.", "Proverbs 18:4", "The words of a man\u2019s mouth are as deep waters, and the wellspring of wisdom as a flowing brook."],
 aqueduct:["All the fluid made in the upper three ventricles, about half a liter a day, has to pass through this one channel, which is narrower than a drinking straw.", "Psalm 23:2", "He maketh me to lie down in green pastures: he leadeth me beside the still waters."],
 fourth_vent:["After leaving the fourth ventricle, the fluid flows over the whole brain and down around the spinal cord, then soaks back into the blood through small tufts at the top of the head.", "Psalm 104:10", "He sendeth the springs into the valleys, which run among the hills."],
 choroid:["The choroid plexus makes about half a liter of fluid every day, so the brain\u2019s fluid is fully renewed three to four times a day.", "Isaiah 58:11", "And the LORD shall guide thee continually, and satisfy thy soul in drought, and make fat thy bones: and thou shalt be like a watered garden, and like a spring of water, whose waters fail not."],
 snigra:["The substantia nigra looks dark because its cells hold neuromelanin, a pigment related to the melanin in skin and hair.", "Psalm 139:12", "Yea, the darkness hideth not from thee; but the night shineth as the day: the darkness and the light are both alike to thee."],
 hippocampus:["The hippocampus builds an inner map of places: some of its cells, called place cells, fire only when you are at one particular spot.", "Psalm 103:2", "Bless the LORD, O my soul, and forget not all his benefits:"],
 amygdala:["The amygdala helps you remember emotional moments vividly, which is why important days often stay so clear in your memory.", "Isaiah 41:10", "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness."],
 cingulate:["The cingulate cortex notices when you make a mistake, often within a tenth of a second, so you can correct course.", "1 John 1:9", "If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness."],
 insula:["The insula senses your body from the inside, such as your heartbeat, hunger and thirst, and helps you feel what others are feeling.", "Galatians 6:2", "Bear ye one another's burdens, and so fulfil the law of Christ."],
 callosum:["About 200 million nerve fibers in the corpus callosum let the two halves of your brain share what they know and work as one.", "Ecclesiastes 4:9", "Two are better than one; because they have a good reward for their labour."],
 dura:["The dura mater is so tough that its Latin name means “tough mother”.", "Psalm 91:4", "He shall cover thee with his feathers, and under his wings shalt thou trust: his truth shall be thy shield and buckler."],
 arachnoid:["The arachnoid is named for its spider-web look. Its fine threads help hold the brain in a cushion of fluid.", "Psalm 46:1", "God is our refuge and strength, a very present help in trouble."],
 pia:["The pia mater is thinner than tissue paper, yet it follows every fold and groove of the brain. Its name means “tender mother”.", "Isaiah 66:13", "As one whom his mother comforteth, so will I comfort you; and ye shall be comforted in Jerusalem."],
 carotid:["Your brain is only about 2% of your body weight, yet it uses about 20% of your oxygen, much of it carried by the carotid arteries.", "Leviticus 17:11", "For the life of the flesh is in the blood: and I have given it to you upon the altar to make an atonement for your souls: for it is the blood that maketh an atonement for the soul."],
 vertebral:["The two vertebral arteries join into one, the basilar artery, which feeds the brainstem that keeps you breathing.", "Psalm 36:9", "For with thee is the fountain of life: in thy light shall we see light."],
 willis:["The circle of Willis joins the brain’s main arteries in a ring, so if one slowly narrows, blood can often reach the brain another way.", "Proverbs 3:6", "In all thy ways acknowledge him, and he shall direct thy paths."],
 aca:["The anterior cerebral arteries feed the inner faces of the frontal lobes, including the areas that move your legs and feet.", "Psalm 18:33", "He maketh my feet like hinds' feet, and setteth me upon my high places."],
 mca:["The middle cerebral artery is the largest branch to the cerebrum. It supplies most of its outer surface, including the main language areas.", "Isaiah 40:31", "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint."],
 pca:["The posterior cerebral arteries feed the occipital lobes, where what you see is put together.", "Matthew 6:22", "The light of the body is the eye: if therefore thine eye be single, thy whole body shall be full of light."],
 veins:["Every minute, about three quarters of a liter of blood flows through your brain and drains back out through its veins.", "Revelation 22:1", "And he shewed me a pure river of water of life, clear as crystal, proceeding out of the throne of God and of the Lamb."],
 bp_motor:["A command from your brain can travel down to the lower spinal cord in roughly a hundredth of a second along these long, insulated fibers.", "Psalm 147:15", "He sendeth forth his commandment upon earth: his word runneth very swiftly."],
 bp_touch:["Touch travels on some of the fastest nerve fibers in the body, so you feel a light tap almost the instant it happens.", "Matthew 8:3", "And Jesus put forth his hand, and touched him, saying, I will; be thou clean. And immediately his leprosy was cleansed."],
 bp_pain:["Pain is a protective warning. People born unable to feel pain often hurt themselves without knowing it, which shows how valuable this pathway is.", "Revelation 21:4", "And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away."],
 bp_memory:["Sleep helps this circuit settle new memories into long-term storage, which is one reason a good night’s rest helps you remember what you learned.", "Psalm 119:11", "Thy word have I hid in mine heart, that I might not sin against thee."],
 bp_reward:["The reward pathway learns from what turns out better than expected, so what we desire can be trained toward what is truly good.", "Psalm 37:4", "Delight thyself also in the LORD; and he shall give thee the desires of thine heart."],
 bp_bg:["This loop helps you stop as well as start: holding back an unwanted movement is part of its job.", "Proverbs 16:32", "He that is slow to anger is better than the mighty; and he that ruleth his spirit than he that taketh a city."],
 bp_language:["Babies are ready from birth to learn the sounds and grammar of the language around them, and pick them up with remarkable ease.", "Colossians 4:6", "Let your speech be alway with grace, seasoned with salt, that ye may know how ye ought to answer every man."],
 bp_fear:["The same pathway that keeps you safe in danger can be calmed: slow breathing and a sense of safety turn down its alarm.", "Psalm 56:3", "What time I am afraid, I will trust in thee."],
 cn_all:["Twelve pairs of nerves leave the brain directly, each through its own small opening in the skull, to reach the eyes, ears, face, tongue, neck and inner organs.", "Psalm 8:3", "When I consider thy heavens, the work of thy fingers, the moon and the stars, which thou hast ordained;"],
 cn_olf:["Smell receptor cells are among the few nerve cells that are replaced throughout life, roughly every month or two.", "2 Corinthians 2:15", "For we are unto God a sweet savour of Christ, in them that are saved, and in them that perish:"],
 cn_opt:["Each optic nerve carries about a million nerve fibers from the back of the eye to the brain.", "Psalm 94:9", "He that planted the ear, shall he not hear? he that formed the eye, shall he not see?"],
 cn_ocul:["As you read, your eyes make several quick, precise jumps every second, each one aimed by nerves like this one.", "Psalm 121:1", "I will lift up mine eyes unto the hills, from whence cometh my help."],
 cn_troch:["The muscle this nerve moves runs through a tiny loop of cartilage, a pulley, that turns its pull toward the nose.", "Psalm 25:15", "Mine eyes are ever toward the LORD; for he shall pluck my feet out of the net."],
 cn_trig:["The clear front of your eye, the cornea, is one of the most sensitive tissues in the body, and all of that feeling travels in the trigeminal nerve.", "Numbers 6:26", "The LORD lift up his countenance upon thee, and give thee peace."],
 cn_abd:["Your two eyes turn together so precisely that what you look at lands on matching spots in each eye, giving one clear picture instead of two.", "Proverbs 15:3", "The eyes of the LORD are in every place, beholding the evil and the good."],
 cn_fac:["About 20 small muscles on each side of your face, all moved by the facial nerve, let you show joy, surprise and kindness without a word.", "Proverbs 15:13", "A merry heart maketh a cheerful countenance: but by sorrow of the heart the spirit is broken."],
 cn_vest:["The hair cells of the inner ear can sense movements smaller than the width of an atom.", "Isaiah 30:21", "And thine ears shall hear a word behind thee, saying, This is the way, walk ye in it, when ye turn to the right hand, and when ye turn to the left."],
 cn_glos:["Pressure sensors in your neck report your blood pressure through this nerve with every heartbeat, so the brain can keep it steady.", "Psalm 119:103", "How sweet are thy words unto my taste! yea, sweeter than honey to my mouth!"],
 cn_vag:["The vagus nerve gently slows your heart. Without it, the heart's own pacemaker would beat at about 100 times a minute, even at rest.", "Isaiah 26:3", "Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee."],
 cn_acc:["Its main roots begin in the spinal cord, climb up into the skull, and then leave it again, a route unlike any other nerve.", "Matthew 11:29", "Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls."],
 cn_hypo:["The tongue is a group of muscles with no bone inside, shaped by the hypoglossal nerve into the sounds of speech.", "Psalm 45:1", "My heart is inditing a good matter: I speak of the things which I have made touching the king: my tongue is the pen of a ready writer."]
};
function fillPanel(r){
  var wd=WONDER[r.id]; $('#pWonder').hidden=!wd;
  if(wd){ $('#pWonderT').textContent=wd[0]; var wv=$('#pWonderV'); wv.textContent='\u201c'+wd[2]+'\u201d'; var ws=document.createElement('small'); ws.textContent=wd[1]+' (KJV)'; wv.appendChild(ws); }
  $('#hFuncs').textContent=r.hFuncs||'What it does'; $('#hDamage').textContent=r.hDamage||'If it is damaged';
  $('#hFuncs').hidden=$('#pFuncs').hidden=(r.kind==='sense'||r.kind==='think'||r.kind==='hw'||r.kind==='sleep'||r.kind==='mind');
  $('#bPrev').textContent='Previous part'; $('#bNext').textContent='Next part'; $('#bPrev').disabled=false; $('#bNext').disabled=false;
  panel.style.setProperty('--rc',r.color);
  $('#pName').textContent=r.name; $('#pWhere').textContent=r.where; var bd=$('#pBadge'); bd.textContent=r.badge||(r.kind==='deep'?'Deep structure, shown in X-ray and Slice views':''); bd.hidden=!bd.textContent;
  $('#pSummary').textContent=r.summary; $('#pDamage').textContent=r.damage; $('#pFact').textContent=r.fact; $('#pJump').hidden=!r.jump;
  var tree=$('#pTree'); tree.innerHTML='';
  if(r.kind==='section'){
    tree.hidden=false;
    var cr=document.createElement('div'); cr.className='crumbs';
    var chain=[]; for(var x=r; x; x=x.parent?R[x.parent]:null) chain.unshift(x);
    var root=document.createElement('span'); root.textContent='Nervous system \u203a'; cr.appendChild(root);
    chain.forEach(function(c,i){
      if(i===chain.length-1){ var b=document.createElement('b'); b.textContent=c.short; cr.appendChild(b); }
      else { var bt=document.createElement('button'); bt.textContent=c.short; bt.addEventListener('click',function(){ select(c.id); }); cr.appendChild(bt);
        var sp=document.createElement('span'); sp.textContent='\u203a'; cr.appendChild(sp); }
    });
    tree.appendChild(cr);
    if(r.children.length){
      var h=document.createElement('h3'); h.textContent='Branches into'; tree.appendChild(h);
      var kd=document.createElement('div'); kd.className='kids';
      r.children.forEach(function(cid){
        var c=R[cid], kb=document.createElement('button'); kb.className='chip'; kb.style.setProperty('--c',c.color);
        kb.innerHTML='<i class="dot"></i>'; kb.appendChild(document.createTextNode(c.short));
        kb.addEventListener('click',function(){ select(cid); }); kd.appendChild(kb);
      });
      tree.appendChild(kd);
    }
    var h2=document.createElement('h3'); h2.textContent='Highlighted in the model'; tree.appendChild(h2);
    var mp=document.createElement('p'); mp.className='dmg';
    mp.textContent=SECTION_MEMBERS[r.id].map(function(n){ return R[n].short; }).join(', ')+'.';
    tree.appendChild(mp);
  } else if(r.kind==='path' || r.kind==='bpath'){
    tree.hidden=false;
    var hp=document.createElement('h3'); hp.textContent='Parts this pathway uses'; tree.appendChild(hp);
    var kp=document.createElement('div'); kp.className='kids';
    r.rel.forEach(function(cid){ var c=R[cid], kb=document.createElement('button'); kb.className='chip'; kb.style.setProperty('--c',c.color);
      kb.innerHTML='<i class="dot"></i>'; kb.appendChild(document.createTextNode(c.short)); kb.addEventListener('click',function(){ select(cid); }); kp.appendChild(kb); });
    tree.appendChild(kp);
    if(r.kind==='bpath') bpDamageUI(tree,r.id);
  } else if(r.fluid) fluidTree(tree,r);
  else if(r.kind==='cnerve') cnFillTree(tree,r);
  else if(r.kind==='sense') fillSense(r);
  else if(r.kind==='think') fillThink(r);
  else if(r.kind==='hw') fillHW(r);
  else if(r.kind==='sleep') fillSleep(r);
  else if(r.kind==='mind') fillMind(r);
  else tree.hidden=true;
  var ul=$('#pFuncs'); ul.innerHTML='';
  r.funcs.forEach(function(t){ var li=document.createElement('li'); li.textContent=t; ul.appendChild(li); });
  fillLobe(r);
  $('#scroll').scrollTop=0;
}
function focusOn(r){
  if(r.mode==='senses'){ senseFocus(r); return; }
  if(r.mode==='think'){ thinkFocus(r); return; }
  if(r.mode==='hw'){ hwFocus(r); return; }
  if(r.mode==='sleep'){ sleepFocus(r); return; }
  if(r.mode==='mind'){ mindFocus(r); return; }
  if(r.kind==='cnerve'){ tgt.az=tgt.az+wrap(r.view.az*Math.PI/180-tgt.az); tgt.el=r.view.el*Math.PI/180; tgt.zoom=r.zoom||1; CENTER_T.set(r.at[0],r.at[1],r.at[2]); return; } // seen from below, framed to include what the nerve reaches
  if(cutOn && mode==='brain'){ cutFocus(r); return; }
  tgt.az=tgt.az+wrap(r.view.az*Math.PI/180-tgt.az);
  tgt.el=r.view.el*Math.PI/180;
  if(r.mode==='nerves'||r.mode==='sections'||r.mode==='spine'){ var at=r.at||(r.mode==='spine'?(r.sv==='whole'?[0,0.82,-0.1]:[0.35,-0.08,0.05]):[0,0,0]); tgt.zoom=r.zoom||0.6; CENTER_T.set(at[0],at[1],at[2]); }
  else { tgt.zoom=Math.min(tgt.zoom,r.zoom||0.9); CENTER_T.copy(BRAIN_C); }
}
function select(id){
  var lyr=layerOf(id); if(lyr && !layerOn[lyr]){ layerOn[lyr]=true; applyVisibility(); }
  if(mode==='spine' && id && R[id] && R[id].sv && R[id].sv!==sView) setSView(R[id].sv);
  if(mode==='diseases'){ dSelect(id); return; }
  if(mode==='senses' && isSense(id)){ var want=(id==='se_all' || SENSE[id].se==='head')?'head':'body'; if(id==='se_all' || want!==seView && !(seView==='head' && SENSE[id].se==='body' && selected===id)) setSeView(want,true); }
  if(mode==='hw' && isHW(id) && R[id].hv!==hView) setHView(R[id].hv,true);
  if(mode==='sleep' && isSL(id)){ var slSw=R[id].lv!==slv; if(slSw) setSlView(R[id].lv,true); if(R[id].stage){ if(slStageAt(slT)!==R[id].stage) slSetTime(SL_JUMP[id]); if(slSw) sleepFocus(R.sl_night); } }
  if(mode==='mind' && isCS(id)){ var csSw2=R[id].lv!==csv; if(csSw2) csSetView(R[id].lv,true); if(R[id].st){ csSetState(R[id].st); if(csSw2) mindFocus(R.cs_states); }
    if(R[id].ol && R[id].ol!==csOr) csSetOr(R[id].ol); if(R[id].ml && R[id].ml!==csMl) csSetMl(R[id].ml); if(id==='cs_pci') csZap(); if(id==='cs_dmn' && !csIn) csSetIn(true); if((id==='cs_cen' || id==='cs_dan') && csIn) csSetIn(false); }
  if(mode==='think' && isThink(id)){ if(R[id].tv!==tView) setTView(R[id].tv,true); if(R[id].tv==='cerebrum') xrayTo(!!R[id].inner); }
  if(id && R[id].kind==='deep' && !xray && !cutOn) setXray(true);
  if(id && R[id].kind==='bpath'){ if(cutOn) setCut(false); if(!xray) setXray(true); }
  if(id && R[id].kind==='cnerve'){ if(cutOn) setCut(false); if(!xray) setXray(true); }
  if(id && R[id].kind==='vessel' && !vesselsOn) setVessels(true);
  if(id && R[id].kind==='cover' && !meningesOn) setMeninges(true);
  selected=id;
  if(id){
    setSpin(false); dismissHint();
    fillPanel(R[id]); panel.classList.add('open'); app.classList.add('panel-open');
    focusOn(R[id]);
    
  } else {
    panel.classList.remove('open'); app.classList.remove('panel-open');
  }
  refreshUI(); updateViewTargets();
}
function step(d){
  if(mode==='diseases'){ dStep(d); return; }
  var list=ORDER.filter(function(id){ return (R[id].mode||'brain')===mode; });
  var i=selected?list.indexOf(selected):-1;
  select(list[(i+d+list.length)%list.length]);
}
function resetView(){
  if(mode==='mind'){ var cd: any={states:[20,12,[0,-0.05,-0.02],1],moment:[38,10,[0,-0.05,0.15],1.05],networks:[28,24,[0,-0.05,-0.02],1],origin:[24,14,[0,-0.05,-0.05],1],mindw:[22,16,[0,-0.05,-0.02],1]}[csv]; tgt.az=cur.az+wrap(cd[0]*Math.PI/180-cur.az); tgt.el=cd[1]*Math.PI/180; tgt.zoom=cd[3]; CENTER_T.set(cd[2][0],cd[2][1],cd[2][2]); setSpin(false); if(selected) select(null); return; }
  if(mode==='sleep'){ tgt.az=cur.az+wrap(20*Math.PI/180-cur.az); tgt.el=(slv==='cycle'?14:10)*Math.PI/180; tgt.zoom=1; CENTER_T.copy(BRAIN_C); setSpin(false); if(selected) select(null); return; }
  if(mode==='hw'){ var hd=HW_DEF[hView]; tgt.az=cur.az+wrap(hd.az-cur.az); tgt.el=hd.el; tgt.zoom=1; CENTER_T.copy(HW_C[hView]); setSpin(false); if(selected) select(null); return; }
  if(mode==='think'){ var td=TH_DEF[tView]; tgt.az=cur.az+wrap(td.az-cur.az); tgt.el=td.el; tgt.zoom=1; CENTER_T.copy(TH_C[tView]); setSpin(false); if(selected) select(null); return; }
  if(cutOn && mode==='brain'){ cutAim(); if(selected) select(null); return; }
  var dv=mode==='spine'?(sView==='whole'?DEF_W:DEF_X):(bodyView()?DEFN:((mode==='senses' && seView==='head')?DEF_SE:DEF)); tgt.az=cur.az+wrap(dv.az-cur.az); tgt.el=dv.el; tgt.zoom=1;
  CENTER_T.copy(mode==='spine'?(sView==='whole'?WHOLE_C:CROSS_C):(bodyView()?BODY_C:((mode==='senses' && seView==='head')?SENSE_C:BRAIN_C))); setSpin(false);
  if(selected) select(null);
}
function dismissHint(){ hint.classList.add('gone'); }

function closeDetails(){
  if(mode==='diseases'){ selected=null; panel.classList.remove('open'); app.classList.remove('panel-open'); refreshUI(); updateViewTargets(); }
  else select(null);
}
function zoomMin(){ return bodyView()?0.1:(mode==='spine'?0.25:((mode==='senses'||mode==='think'||mode==='hw'||mode==='sleep'||mode==='mind')?0.3:0.35)); }
/* ---- zoom toward a point and pan (move the view centre in the screen plane) */
var PV=new THREE.Vector3(), PU=new THREE.Vector3(), CV=new THREE.Vector3();
function pxWorld(dist){ return 2*dist*Math.tan(camera.fov*Math.PI/360)/H; }
function panBase(){ if(mode==='hw') return HW_C[hView]; if(mode==='think') return TH_C[tView]; return mode==='spine'?(sView==='whole'?WHOLE_C:CROSS_C):(bodyView()?BODY_C:((mode==='senses' && seView==='head')?SENSE_C:BRAIN_C)); }
function panRadius(){ if(mode==='hw') return hView==='network'?1.4:2.8; if(mode==='think') return tView==='cerebellum'?2.2:1.6; return mode==='spine'?(sView==='whole'?1.0:1.8):(bodyView()?2.3:((mode==='senses' && seView==='head')?1.6:1.3)); }
function clampV(v){ var b=panBase(), r=panRadius(); CV.copy(v).sub(b); if(CV.length()>r){ CV.setLength(r); v.copy(b).add(CV); } }
function shiftCenter(dx,dy,s,both){
  camera.updateMatrixWorld();
  PV.setFromMatrixColumn(camera.matrixWorld,0).multiplyScalar(dx*s);
  PU.setFromMatrixColumn(camera.matrixWorld,1).multiplyScalar(-dy*s);
  CENTER_T.add(PV).add(PU); clampV(CENTER_T);
  if(both){ CENTER.add(PV).add(PU); clampV(CENTER); }
}
function panBy(dx,dy){ if(dx||dy){ shiftCenter(-dx,-dy,pxWorld(cur.fit*cur.zoom*cur.pm),true); setSpin(false); } }
function zoomAt(f,sx?,sy?){
  var z0=tgt.zoom, z1=clamp(z0*f,zoomMin(),1.8);
  if(Math.abs(z1-z0)<1e-6) return;
  tgt.zoom=z1;
  if(sx==null) return;
  // keep the point under the fingers or cursor in place while zooming
  shiftCenter(sx-(W/2-cur.ox),sy-(H/2-cur.oy),pxWorld(tgt.fit*z0*tgt.pm)*(1-z1/z0),false);
}
$('#close').addEventListener('click',closeDetails);
$('#bPrev').addEventListener('click',function(){ step(-1); });
$('#bNext').addEventListener('click',function(){ step(1); });
$('#bReset').addEventListener('click',resetView);
$('#bXray').addEventListener('click',function(){ setXray(!xray); });
$('#bLabels').addEventListener('click',function(){ setLabels(!showLabels); });
$('#bSpin').addEventListener('click',function(){ setSpin(!autoSpin); });
$('#bVessels').addEventListener('click',function(){ setVessels(!vesselsOn); });
$('#bMen').addEventListener('click',function(){ setMeninges(!meningesOn); });
$('#mBrain').addEventListener('click',function(){ setMode('brain'); });
$('#mNerves').addEventListener('click',function(){ setMode('nerves'); });
$('#mSections').addEventListener('click',function(){ setMode('sections'); });
$('#mDiseases').addEventListener('click',function(){ setMode('diseases'); });
$('#mSpine').addEventListener('click',function(){ setMode('spine'); });
$('#mSenses').addEventListener('click',function(){ setMode('senses'); });
$('#mThink').addEventListener('click',function(){ setMode('think'); });
$('#mHW').addEventListener('click',function(){ setMode('hw'); });
$('#mSleep').addEventListener('click',function(){ setMode('sleep'); });
$('#mMind').addEventListener('click',function(){ setMode('mind'); });
$('#svCross').addEventListener('click',function(){ setSView('cross'); });
$('#svWhole').addEventListener('click',function(){ setSView('whole'); });
$('#bPaths').addEventListener('click',function(){ setPaths(!showAllPaths); });
$('#bTracts').addEventListener('click',function(){ setTracts(!tractsOn); });
$('#bSignals').addEventListener('click',function(){ setSignals(!signalsOn); });
$('#pJump').addEventListener('click',function(){ var j=MEN_N[selected]; setMode('brain'); if(j){ setMeninges(true); select(j); } });
$('#bFlow').addEventListener('click',function(){ if(!vesselsOn) setVessels(true); setFlow(!flowOn); });

/* ------------------------------------------------------------------ my learning: saved on this device */
// All saved data passes through Store, so a cloud service with sign-in can later sync it by listening to onChange and calling replace().
var Store=(function(){
  var KEY='brainExplorer.v1', subs=[], tmr=0;
  function blank(){ return {v:1,viewed:{},fav:{},notes:{},quiz:{},opens:{},modes:{},days:{}}; }
  // every value is checked, so a damaged or hand-edited backup cannot break the app
  var own=function(o,k){ return Object.prototype.hasOwnProperty.call(o,k); }, num=function(x){ return typeof x==='number' && isFinite(x); };
  function clean(d){ var b=blank(); if(!d || typeof d!=='object' || d.v!==1) return null;
    Object.keys(b).forEach(function(k){ var src=d[k]; if(k==='v' || !src || typeof src!=='object' || Array.isArray(src)) return;
      Object.keys(src).forEach(function(id){ var x=src[id];
        if(k==='notes'){ if(x && typeof x==='object' && typeof x.t==='string' && num(x.ts)) b.notes[id]={t:x.t.slice(0,20000),ts:x.ts}; }
        else if(k==='quiz'){ if(x && typeof x==='object' && num(x.best) && num(x.of)) b.quiz[id]={best:x.best,of:x.of,n:num(x.n)?x.n:0,last:num(x.last)?x.last:x.best,ts:num(x.ts)?x.ts:0}; }
        else if(num(x)) b[k][id]=x; }); });
    // parts that no longer exist are dropped (and names such as "constructor" can never sneak in)
    ['viewed','fav','notes','opens'].forEach(function(k){ Object.keys(b[k]).forEach(function(id){ if(!own(R,id)) delete b[k][id]; }); });
    return b; }
  function load(){ try{ var t=localStorage.getItem(KEY); if(t){ var d=clean(JSON.parse(t)); if(d) return d; } }catch(e){} return blank(); }
  var data=load(), warned=false;
  // returns false when the device would not save (storage full, blocked or private browsing)
  function flush(){ clearTimeout(tmr); tmr=0; try{ localStorage.setItem(KEY,JSON.stringify(data)); return true; }catch(e){
    if(!warned){ warned=true; setTimeout(function(){ window.alert('This device would not save your progress (its storage may be full, blocked, or in private browsing). What you do now may be lost when you close the app.'); },0); }
    return false; } }
  function save(){ clearTimeout(tmr); tmr=setTimeout(flush,400); subs.forEach(function(f){ f(data); }); }
  window.addEventListener('pagehide',function(){ if(tmr) flush(); });
  // another open tab saved: take its data instead of later writing this tab's older copy over it
  window.addEventListener('storage',function(e){ if(e.key!==KEY) return; var d=null; try{ d=e.newValue?clean(JSON.parse(e.newValue)):blank(); }catch(x){} if(!d) return;
    clearTimeout(tmr); tmr=0; data=d; subs.forEach(function(f){ f(data); }); });
  return {get:function(){ return data; }, save:save, flush:flush, clean:clean, onChange:function(f){ subs.push(f); },
    replace:function(d){ data=d; var ok=flush(); subs.forEach(function(f){ f(data); }); return ok; }, clear:function(){ data=blank(); try{ localStorage.removeItem(KEY); }catch(e){} subs.forEach(function(f){ f(data); }); }};
})();
var MODE_BTN={brain:'mBrain',nerves:'mNerves',spine:'mSpine',sections:'mSections',diseases:'mDiseases',senses:'mSenses',think:'mThink',hw:'mHW',sleep:'mSleep',mind:'mMind'};
var MODE_ORDER=['brain','nerves','spine','sections','diseases','senses','think','hw','sleep','mind'];
function modeOf(id){ var r=R[id]; return r.kind==='disease'?'diseases':(r.mode||'brain'); }
function modeName(m){ var b=$('#'+MODE_BTN[m]), t=b && b.querySelector('.tl'); return (t||b).textContent; }
function dayKey(t?){ var d=t?new Date(t):new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
var mineId=null, mineSeen=null, meEl=$('#me'), meBody=$('#meBody'), noteEl=$('#pNote'), favEl=$('#pFav');
function minePart(){ var id=mode==='diseases'?(selected||curDisease):selected; return id && R[id]?id:null; }
function syncMine(){
  var id=minePart(), d=Store.get();
  favEl.hidden=$('#pMine').hidden=!id; if(!id){ mineId=null; return; }
  var on=!!d.fav[id]; favEl.setAttribute('aria-pressed',on?'true':'false'); favEl.lastChild.textContent=on?'Saved to favorites':'Save to favorites';
  if(id!==mineId){ mineId=id; noteEl.value=(d.notes[id] && d.notes[id].t)||''; noteEl.setAttribute('aria-label','My notes on '+R[id].name); mineSeen=null; }
  // count a part as explored once its details are actually showing
  setTimeout(function(){ if(mineId===id && mineSeen!==id && panel.classList.contains('open')){ mineSeen=id; if(!d.viewed[id]) d.viewed[id]=Date.now(); d.opens[id]=(d.opens[id]||0)+1; d.days[dayKey()]=1; Store.save(); } },0);
}
// @ts-expect-error -- deliberately wraps the fillPanel function declared above
var _fillPanel=fillPanel; fillPanel=function(r){ _fillPanel(r); syncMine(); };
// @ts-expect-error -- deliberately wraps the fillDPanel function declared above
var _fillDPanel=fillDPanel; fillDPanel=function(){ _fillDPanel(); syncMine(); };
// @ts-expect-error -- deliberately wraps the closeDetails function declared above
var _closeDetails=closeDetails; closeDetails=function(){ _closeDetails(); syncMine(); };
// @ts-expect-error -- deliberately wraps the setMode function declared above
var _setMode=setMode; setMode=function(m){ var was=mode; _setMode(m); if(mode!==was){ var d=Store.get(); d.modes[mode]=(d.modes[mode]||0)+1; d.days[dayKey()]=1; Store.save(); } };
favEl.addEventListener('click',function(){ var id=mineId; if(!id) return; var d=Store.get(); if(d.fav[id]) delete d.fav[id]; else d.fav[id]=Date.now(); Store.save(); syncMine(); });
noteEl.addEventListener('input',function(){ var id=mineId; if(!id) return; var d=Store.get(), t=noteEl.value; if(t.trim()) d.notes[id]={t:t,ts:Date.now()}; else delete d.notes[id]; Store.save(); });
function goPart(id){ closeMe(true); var m=modeOf(id); if(m!==mode) setMode(m); select(id); if(selected===id) $('#close').focus(); /* keep keyboard focus in the details just opened */ }

// quizzes, made from the descriptions of the parts
function quizPool(m){
  var parts=REGIONS.filter(function(r){ return modeOf(r.id)===m && r.kind!=='disease'; }), seen={}, qs=[];
  parts.forEach(function(r){ (r.funcs||[]).forEach(function(f){ seen[f]=(seen[f]||0)+1; }); });
  // words that name just one part, so a question that mentions another part's name can be left out as ambiguous
  var nw=function(r){ return (r.name+' '+(r.short||'')).toLowerCase().split(/[^a-z]+/).filter(function(w){ return w.length>4; }); }, cnt={};
  parts.forEach(function(r){ nw(r).filter(function(w,i,a){ return a.indexOf(w)===i; }).forEach(function(w){ cnt[w]=(cnt[w]||0)+1; }); });
  // facts that share several long words with another part's fact are too close to tell apart
  var fw=function(t){ return (t||'').toLowerCase().split(/[^a-z]+/).filter(function(w,i,a){ return w.length>5 && a.indexOf(w)===i; }); };
  function twin(r){ var a=fw(r.fact); return parts.some(function(o){ if(o===r) return false; var b=fw(o.fact); return a.filter(function(w){ return b.indexOf(w)>=0; }).length>=3; }); }
  function other(r,t){ t=t.toLowerCase(); return /not shown/.test(t) || parts.some(function(o){ return o!==r && nw(o).some(function(w){ return cnt[w]===1 && t.indexOf(w)>=0; }); }); }
  parts.forEach(function(r){
    (r.kind==='bpath'?[]:(r.funcs||[])).forEach(function(f){ if(seen[f]===1 && f.length>12 && !/^(It|They|This|The signal)\b/.test(f) && !other(r,f)) qs.push({id:r.id,kind:'f',text:f}); });
    var fact=r.fact||'', low=fact.toLowerCase(), names=[r.name,r.short||''].join(' ').toLowerCase().split(/[^a-z]+/).filter(function(w){ return w.length>4; });
    if(fact.length>30 && !/^(It|They|This|These)\b/.test(fact) && !names.some(function(w){ return low.indexOf(w)>=0; }) && !other(r,fact) && !twin(r)) qs.push({id:r.id,kind:'x',text:fact});
  });
  return {parts:parts,qs:qs};
}
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function label(id){ return R[id].short||R[id].name; }
function makeQuiz(m){
  var ms=m==='all'?MODE_ORDER:[m], qs=[], pools={};
  ms.forEach(function(k){ var p=quizPool(k); pools[k]=p; if(p.parts.length>=4) p.qs.forEach(function(q){ q.m=k; qs.push(q); }); });
  shuffle(qs); var out=[], used={};
  for(var i=0;i<qs.length && out.length<10;i++){ var q=qs[i]; if(used[q.id]) continue; used[q.id]=1;
    var others=shuffle(pools[q.m].parts.filter(function(r){ return r.id!==q.id && label(r.id)!==label(q.id); }).map(function(r){ return r.id; }));
    var opts=[q.id], labs={}; labs[label(q.id)]=1; others.forEach(function(o){ if(opts.length<4 && !labs[label(o)]){ labs[label(o)]=1; opts.push(o); } });
    if(opts.length===4) out.push({id:q.id,kind:q.kind,text:q.text,opts:shuffle(opts)}); }
  return out;
}
function quizModes(){ return MODE_ORDER.filter(function(m){ var p=quizPool(m); return p.parts.length>=4 && p.qs.length>=4; }); }

// the My learning window
function h(tag,cls?,txt?){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
function btn(txt,fn,cls?){ var b=h('button',cls||null,txt); b.type='button'; b.addEventListener('click',fn); return b; }
function openMe(){ renderMe(); meEl.classList.remove('hidden'); $('#meClose').focus(); }
function closeMe(keepFocus?){ if(meEl.classList.contains('hidden')) return; meEl.classList.add('hidden'); quiz=null; if(!keepFocus) $('#meBtn').focus(); }
function streak(days){ var n=0, t=new Date(); if(!days[dayKey(t)]) t.setDate(t.getDate()-1); while(days[dayKey(t)]){ n++; t.setDate(t.getDate()-1); } return n; }
function renderMe(){
  var d=Store.get(); meBody.innerHTML=''; $('#meTitle').textContent='My learning';
  meBody.appendChild(h('p','mine-sub','Your progress, favorites, notes and quiz scores are saved only on this device. Download a backup to keep them safe or move them to another device.'));
  // progress
  meBody.appendChild(h('h2',null,'Progress'));
  var all=REGIONS.length, got=REGIONS.filter(function(r){ return d.viewed[r.id]; }).length, big=h('div','me-big');
  big.appendChild(h('b',null,String(got))); big.appendChild(h('span',null,'of '+all+' parts explored ('+(got && got/all<0.01?'<1':Math.round(got/all*100))+'%)')); meBody.appendChild(big);
  var bar=h('div','me-bar'), bi=h('i'); bi.style.width=(got/all*100)+'%'; bar.appendChild(bi); bar.setAttribute('role','img'); bar.setAttribute('aria-label',got+' of '+all+' parts explored'); meBody.appendChild(bar);
  var rows=h('div','me-rows'); rows.style.marginTop='10px';
  MODE_ORDER.forEach(function(m){ var ps=REGIONS.filter(function(r){ return modeOf(r.id)===m; }), n=ps.filter(function(r){ return d.viewed[r.id]; }).length;
    var b=btn('',function(){ closeMe(true); setMode(m); }, 'me-row'); b.appendChild(h('span',null,modeName(m)));
    var mb=h('div','me-bar'), mi=h('i'); mi.style.width=(n/ps.length*100)+'%'; mb.appendChild(mi); b.appendChild(mb); b.appendChild(h('small',null,n+' / '+ps.length));
    b.setAttribute('aria-label',modeName(m)+': '+n+' of '+ps.length+' parts explored. Open this mode.'); rows.appendChild(b); });
  meBody.appendChild(rows);
  // favorites
  var favs=Object.keys(d.fav).filter(function(id){ return R[id]; }).sort(function(a,b){ return d.fav[b]-d.fav[a]; });
  meBody.appendChild(h('h2',null,'Favorites'+(favs.length?' ('+favs.length+')':'')));
  if(!favs.length) meBody.appendChild(h('p','me-empty','Tap “Save to favorites” on any part to keep it here.'));
  else { var fc=h('div','me-chips'); favs.forEach(function(id){ fc.appendChild(btn('★ '+R[id].name,function(){ goPart(id); })); }); meBody.appendChild(fc); }
  // wonder cards
  var wids=Object.keys(WONDER).filter(function(id){ return R[id]; }), wfound=wids.filter(function(id){ return d.viewed[id]; });
  meBody.appendChild(h('h2',null,'Wonder cards ('+wfound.length+' of '+wids.length+')'));
  meBody.appendChild(h('p','mine-sub','Every part in the Brain view has a wonder card: one detail of how it is made, with a verse from the King James Bible. Open a part to find its card.'));
  if(!wfound.length) meBody.appendChild(h('p','me-empty','Open any part in the Brain view to find your first card.'));
  else { var wg=h('div','me-wonder'); wfound.forEach(function(id){ var b=btn(R[id].short||R[id].name,function(){ goPart(id); }); b.appendChild(h('small',null,WONDER[id][1])); b.setAttribute('aria-label',(R[id].short||R[id].name)+', '+WONDER[id][1]+'. Open this part.'); wg.appendChild(b); }); meBody.appendChild(wg); }
  // notes
  var notes=Object.keys(d.notes).filter(function(id){ return R[id]; }).sort(function(a,b){ return d.notes[b].ts-d.notes[a].ts; });
  meBody.appendChild(h('h2',null,'My notes'+(notes.length?' ('+notes.length+')':'')));
  if(!notes.length) meBody.appendChild(h('p','me-empty','Open any part and write in “My notes” at the end of its details.'));
  else notes.forEach(function(id){ var b=btn('',function(){ goPart(id); },'me-note'); b.appendChild(h('b',null,R[id].name)); b.appendChild(h('span',null,d.notes[id].t)); meBody.appendChild(b); });
  // quizzes
  meBody.appendChild(h('h2',null,'Quizzes'));
  meBody.appendChild(h('p','mine-sub','Ten questions made from the parts of each mode. Your best score is saved.'));
  var qb=h('div','me-btns');
  ['all'].concat(quizModes()).forEach(function(m){ var s=d.quiz[m], b=btn(m==='all'?'Mixed: every mode':modeName(m),function(){ startQuiz(m); },m==='all'?'primary':null);
    if(s) b.appendChild(h('small',null,'best '+s.best+'/'+s.of)); qb.appendChild(b); });
  meBody.appendChild(qb);
  // activity
  meBody.appendChild(h('h2',null,'Your activity'));
  var days=Object.keys(d.days).length, opens=0; Object.keys(d.opens).forEach(function(k){ opens+=d.opens[k]; });
  var fx=h('div','facts'); [[String(days),days===1?'day exploring':'days exploring'],[String(streak(d.days)),'day streak'],[String(opens),'times parts opened']].forEach(function(f){ var c=h('div'); c.appendChild(h('b',null,f[0])); c.appendChild(h('span',null,f[1])); fx.appendChild(c); });
  meBody.appendChild(fx);
  var top=Object.keys(d.opens).filter(function(id){ return R[id]; }).sort(function(a,b){ return d.opens[b]-d.opens[a]; }).slice(0,5);
  var mm=Object.keys(d.modes).filter(function(m){ return MODE_BTN[m]; }).sort(function(a,b){ return d.modes[b]-d.modes[a]; })[0];
  if(mm) meBody.appendChild(h('p','mine-sub','Mode you open most: '+modeName(mm)+'.'));
  if(top.length){ meBody.appendChild(h('p','mine-sub','Parts you open most:')); var ol=h('ol','me-top'); top.forEach(function(id){ var li=h('li',null,R[id].name+' '); li.appendChild(h('small',null,'('+d.opens[id]+')')); ol.appendChild(li); }); meBody.appendChild(ol); }
  // data
  meBody.appendChild(h('h2',null,'Your data'));
  var db=h('div','me-btns');
  db.appendChild(btn('Download backup',downloadBackup)); db.appendChild(btn('Restore from backup',function(){ $('#meFile').click(); }));
  db.appendChild(btn('Clear my data',function(){ if(window.confirm('Delete all your progress, favorites, notes and quiz scores on this device? This cannot be undone.')){ Store.clear(); mineId=null; syncMine(); renderMe(); $('#meClose').focus(); } },'danger'));
  meBody.appendChild(db);
}
function downloadBackup(){
  Store.flush(); var blob=new Blob([JSON.stringify(Store.get(),null,1)],{type:'application/json'}), a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download='brain-explorer-backup-'+dayKey()+'.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); },1000);
}
$('#meFile').addEventListener('change',function(){ var inp=(this as HTMLInputElement), f=inp.files && inp.files[0]; inp.value=''; if(!f) return; var rd=new FileReader();
  rd.onload=function(){ var d=null; try{ d=Store.clean(JSON.parse(String(rd.result))); }catch(e){}
    if(!d){ window.alert('That file is not a Brain Explorer backup.'); return; }
    if(window.confirm('Replace your saved progress, favorites, notes and quiz scores on this device with this backup?')){ var saved=Store.replace(d); mineId=null; syncMine(); renderMe(); $('#meClose').focus(); if(!saved) window.alert('The backup is showing now, but this device would not save it, so it will be gone when you close the app.'); } };
  rd.readAsText(f); });
var quiz=null;
function startQuiz(m){ var qs=makeQuiz(m); if(qs.length<4){ window.alert('Not enough questions for this quiz yet.'); return; } quiz={m:m,qs:qs,i:0,right:0,done:false}; renderQuiz(); }
function renderQuiz(){
  var q=quiz.qs[quiz.i]; meBody.innerHTML=''; $('#meTitle').textContent='Quiz: '+(quiz.m==='all'?'every mode':modeName(quiz.m));
  if(quiz.done){ var d=Store.get(), n=quiz.qs.length, s=d.quiz[quiz.m];
    var big=h('div','me-big'); big.appendChild(h('b',null,quiz.right+' / '+n)); big.appendChild(h('span',null,quiz.right===n?'Perfect score!':(quiz.right>=n*0.7?'Well done!':'Keep exploring and try again.'))); meBody.appendChild(big);
    if(s) meBody.appendChild(h('p','mine-sub','Best score: '+s.best+' / '+s.of+' · quizzes taken: '+s.n));
    var b=h('div','me-btns'); b.appendChild(btn('Try another',function(){ startQuiz(quiz.m); },'primary')); b.appendChild(btn('Back to My learning',function(){ quiz=null; renderMe(); $('#meClose').focus(); })); meBody.appendChild(b);
    b.firstChild.focus(); return; }
  meBody.appendChild(h('p','me-q-head','Question '+(quiz.i+1)+' of '+quiz.qs.length+' · '+quiz.right+' right so far'));
  meBody.appendChild(h('p','me-q-text',q.kind==='f'?'Which part does this?':'Which part is this about?'));
  meBody.appendChild(h('p','me-q-quote',q.text));
  var opts=h('div','me-q-opts'), fb=h('p','me-q-fb'); fb.setAttribute('aria-live','polite');
  q.opts.forEach(function(id){ opts.appendChild(btn(R[id].name,function(){
    if(q.answered) return; q.answered=true; var ok=id===q.id; if(ok) quiz.right++;
    Array.prototype.forEach.call(opts.children,function(b,i){ var o=q.opts[i]; if(o===q.id) b.classList.add('right'); else if(o===id) b.classList.add('wrong'); b.setAttribute('aria-disabled','true'); });
    fb.textContent=(ok?'Correct! ':'Not quite. The answer is '+R[q.id].name+'. ')+(R[q.id].where?'Where: '+R[q.id].where+'.':'');
    var last=quiz.i===quiz.qs.length-1, nx=btn(last?'See my score':'Next question',function(){ if(last){ quiz.done=true; var d=Store.get(), s=d.quiz[quiz.m]||{best:0,of:quiz.qs.length,n:0};
        s.n++; s.last=quiz.right; s.of=quiz.qs.length; if(quiz.right>=s.best) s.best=quiz.right; s.ts=Date.now(); d.quiz[quiz.m]=s; d.days[dayKey()]=1; Store.save(); } else quiz.i++; renderQuiz(); },'primary');
    foot.insertBefore(nx,foot.firstChild); nx.focus(); })); });
  var foot=h('div','me-btns me-q-foot'); foot.appendChild(btn('Stop quiz',function(){ quiz=null; renderMe(); $('#meClose').focus(); }));
  meBody.appendChild(opts); meBody.appendChild(fb); meBody.appendChild(foot);
  opts.firstChild.focus();
}
$('#meBtn').addEventListener('click',openMe);
$('#meClose').addEventListener('click',function(){ closeMe(); });
meEl.addEventListener('click',function(e){ if(e.target===meEl) closeMe(); });
meEl.addEventListener('keydown',function(e){ if(e.key!=='Tab') return; var f=meEl.querySelectorAll('button:not([disabled]),[href],textarea,input:not([hidden])'); if(!f.length) return; var a=f[0], z=f[f.length-1];
  if(e.shiftKey && document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement===z){ e.preventDefault(); a.focus(); } });

/* ------------------------------------------------------------------ search every part (Fuse.js, with a simple fallback) */
var findEl=$('#find'), findIn=$('#findIn'), findList=$('#findList'), findHint=$('#findHint'), fuse=null, findDocs=null, findT=0;
function findData(){ if(findDocs) return findDocs;
  findDocs=REGIONS.map(function(r){ return {id:r.id,name:r.name,short:r.short||'',where:r.where||'',group:(r.group||'').split(': ').pop(),funcs:(r.funcs||[]).join(' · '),summary:r.summary||''}; });
  return findDocs; }
// a part whose name matches what was typed comes first: exact name, then names that start with it, then a word that does
// (so "pons" finds the Pons before "Unresponsive"), keeping the search's own order within each group
function findRank(ids,q){
  q=q.toLowerCase().trim();
  var tier=function(id){ var r=R[id], ns=[r.name,r.short||''].map(function(x){ return x.toLowerCase(); });
    if(ns.some(function(n){ return n===q; })) return 0;
    if(ns.some(function(n){ return n.indexOf(q)===0; })) return 1;
    if(ns.some(function(n){ return (' '+n).indexOf(' '+q)>=0; })) return 2;
    return 3; };
  return ids.map(function(id,i){ return [id,tier(id),i]; }).sort(function(a,b){ return a[1]-b[1] || a[2]-b[2]; }).map(function(x){ return x[0]; });
}
function findSearch(q){ return findRank(findSearch0(q),q); }
function findSearch0(q){
  var docs=findData();
  if(!fuse && window.Fuse) fuse=new window.Fuse(docs,{keys:[{name:'name',weight:3},{name:'short',weight:2},{name:'group',weight:1},{name:'where',weight:1},{name:'funcs',weight:0.8},{name:'summary',weight:0.4}],threshold:0.34,ignoreLocation:true,minMatchCharLength:2});
  if(fuse) return fuse.search(q,{limit:40}).map(function(x){ return x.item.id; });
  // the library did not load (for example offline on a first visit): plain word matching instead
  var words=q.toLowerCase().split(/\s+/).filter(Boolean);
  return docs.map(function(d){ var sc=0; words.forEach(function(w){ if(d.name.toLowerCase().indexOf(w)>=0) sc+=3; if(d.short.toLowerCase().indexOf(w)>=0) sc+=2; if((d.where+' '+d.group).toLowerCase().indexOf(w)>=0) sc+=1; if((d.funcs+' '+d.summary).toLowerCase().indexOf(w)>=0) sc+=0.5; }); return [d.id,sc]; })
    .filter(function(x){ return x[1]>0; }).sort(function(a,b){ return b[1]-a[1]; }).slice(0,20).map(function(x){ return x[0]; });
}
function findItem(id){ var r=R[id], b=btn('',function(){ closeFind(true); goPart(id); },'find-item'), t=h('b'), dot=h('i');
  dot.style.background=r.color||'var(--accent)'; t.appendChild(dot); t.appendChild(document.createTextNode(r.name)); b.appendChild(t);
  b.appendChild(h('span',null,modeName(modeOf(id))+(r.where?' · '+r.where:''))); b.setAttribute('aria-label',r.name+', in '+modeName(modeOf(id))); return b; }
function renderFind(){
  var q=findIn.value.trim(); findList.innerHTML='';
  if(q.length<2){ var d=Store.get(), rec=Object.keys(d.viewed).filter(function(id){ return R[id]; }).sort(function(a,b){ return d.viewed[b]-d.viewed[a]; }).slice(0,6);
    findHint.textContent='Type a name, a place or what a part does, such as “memory” or “balance”.'+(window.Fuse?' Spelling mistakes are fine.':'');
    if(rec.length){ findList.appendChild(h('p','find-head','Recently explored')); rec.forEach(function(id){ findList.appendChild(findItem(id)); }); }
    return; }
  var ids=findSearch(q).slice(0,20);
  findHint.textContent=ids.length?(ids.length===20?'Top 20 results':ids.length+(ids.length===1?' result':' results')):'No parts match “'+q+'”. Try another word.';
  ids.forEach(function(id){ findList.appendChild(findItem(id)); });
}
function openFind(){ closeMe(true); findEl.classList.remove('hidden'); findIn.value=''; renderFind(); findIn.focus(); }
function closeFind(keepFocus?){ if(findEl.classList.contains('hidden')) return; findEl.classList.add('hidden'); if(!keepFocus) $('#findBtn').focus(); }
findIn.addEventListener('input',function(){ clearTimeout(findT); findT=setTimeout(function(){ findT=0; renderFind(); },90); });
findIn.addEventListener('keydown',function(e){ if(e.key==='ArrowDown' || e.key==='Enter'){ if(findT){ clearTimeout(findT); findT=0; renderFind(); } /* act on what is typed now, not on results still waiting to refresh */ var f=findList.querySelector('.find-item'); if(f){ e.preventDefault(); if(e.key==='Enter') f.click(); else f.focus(); } } });
findList.addEventListener('keydown',function(e){ var items=Array.prototype.slice.call(findList.querySelectorAll('.find-item')), i=items.indexOf(document.activeElement); if(i<0) return;
  if(e.key==='ArrowDown'){ e.preventDefault(); (items[i+1]||items[i]).focus(); } else if(e.key==='ArrowUp'){ e.preventDefault(); if(i>0) items[i-1].focus(); else findIn.focus(); } });
$('#findBtn').addEventListener('click',openFind);
$('#findClose').addEventListener('click',function(){ closeFind(); });
findEl.addEventListener('click',function(e){ if(e.target===findEl) closeFind(); });
findEl.addEventListener('keydown',function(e){ if(e.key!=='Tab') return; var f=findEl.querySelectorAll('button,input'); var a=f[0], z=f[f.length-1];
  if(e.shiftKey && document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement===z){ e.preventDefault(); a.focus(); } });
// keep the app working offline (sw.js sits next to this page)
if('serviceWorker' in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) window.addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
$('#goBtn').addEventListener('click',function(){ intro.classList.add('hidden'); canvas.focus({preventScroll:true}); });
$('#infoBtn').addEventListener('click',function(){ intro.classList.remove('hidden'); $('#goBtn').focus(); });
window.addEventListener('keydown',function(e){
  if(e.target && ((e.target as HTMLElement).tagName==='INPUT' || (e.target as HTMLElement).tagName==='TEXTAREA') && e.key!=='Escape') return;
  if(!meEl.classList.contains('hidden')){ if(e.key==='Escape'){ e.preventDefault(); closeMe(); } return; }
  if(!findEl.classList.contains('hidden')){ if(e.key==='Escape'){ e.preventDefault(); closeFind(); } return; }
  if(e.key==='/' && intro.classList.contains('hidden')){ e.preventDefault(); openFind(); return; }
  if(e.ctrlKey || e.metaKey || e.altKey) return;
  if(/^Arrow/.test(e.key) && e.target && (e.target as HTMLElement).closest && (e.target as HTMLElement).closest('[role=tab],[role=slider]')) return;
  if(e.key==='Escape'){ if(!ddMenu.hidden) closeDD(); else if(!intro.classList.contains('hidden')) $('#goBtn').click(); else closeDetails(); }
  else if(e.key==='+' || e.key==='='){ zoomAt(1/1.25); }
  else if(e.key==='-' || e.key==='_'){ zoomAt(1.25); }
  else if(selected && e.key==='ArrowRight'){ step(1); }
  else if(selected && e.key==='ArrowLeft'){ step(-1); }
});

/* ------------------------------------------------------------ parts dropdown */
var ddBtn=$('#ddBtn'), ddMenu=$('#ddMenu'), ddSearch=$('#ddSearch'), ddEmpty=$('#ddEmpty');
var finePointer=!!(window.matchMedia && window.matchMedia('(pointer:fine)').matches);
if(finePointer) hint.textContent='Drag to rotate, scroll to zoom, right-drag to move, click a part';
function placeDD(){
  ddMenu.style.left=''; var r=ddMenu.getBoundingClientRect(), ar=app.getBoundingClientRect();
  if(r.right>ar.right-14) ddMenu.style.left=Math.round(ar.right-14-r.right)+'px';
  ddMenu.style.maxHeight=Math.max(220,ar.bottom-r.top-14)+'px';
}
function openDD(){
  ddMenu.hidden=false; ddBtn.setAttribute('aria-expanded','true'); dismissHint();
  placeDD();
  var el=selected && chipEls[selected];
  if(el && !el.hidden && el.scrollIntoView) el.scrollIntoView({block:'nearest'}); else ddMenu.scrollTop=0;
  if(finePointer) ddSearch.focus({preventScroll:true});
}
function closeDD(){
  if(ddMenu.hidden) return;
  if(ddMenu.contains(document.activeElement)) ddBtn.focus();
  ddMenu.hidden=true; ddBtn.setAttribute('aria-expanded','false');
  if(ddSearch.value){ ddSearch.value=''; filterDD(); }
}
function filterDD(){
  var q=ddSearch.value.trim().toLowerCase(), kids=chipsEl.children, sep=null, sepHas=false, any=false;
  function closeSep(){ if(sep) sep.classList.toggle('nomatch',!sepHas); }
  for(var i=0;i<kids.length;i++){
    var el=kids[i];
    if(el.classList.contains('sep')){ closeSep(); sep=el; sepHas=false; continue; }
    var r=R[el.dataset.id], ok=!q || r.name.toLowerCase().indexOf(q)>=0 || r.short.toLowerCase().indexOf(q)>=0;
    el.classList.toggle('nomatch',!ok);
    if(ok && !el.hidden){ sepHas=true; any=true; }
  }
  closeSep();
  ddEmpty.hidden=any;
}
function updateDD(){
  if(mode==='diseases'){
    var dz=R[curDisease||'d_alz'];
    ddBtn.style.setProperty('--c',dz.color); ddBtn.classList.add('has');
    $('#ddLabel').textContent=dz.short; $('#ddCount').textContent=''; $('#ddClear').hidden=true;
    return;
  }
  var n=0; for(var id in chipEls){ if(!chipEls[id].hidden) n++; }
  if(selected){
    ddBtn.style.setProperty('--c',R[selected].color); ddBtn.classList.add('has');
    $('#ddLabel').textContent=R[selected].short; $('#ddCount').textContent='';
  } else {
    ddBtn.style.removeProperty('--c'); ddBtn.classList.remove('has');
    $('#ddLabel').textContent='Choose a part'; $('#ddCount').textContent=n;
  }
  $('#ddClear').hidden=!selected;
}
ddBtn.addEventListener('click',function(){ if(ddMenu.hidden) openDD(); else closeDD(); });
ddSearch.addEventListener('input',filterDD);
ddSearch.addEventListener('keydown',function(e){
  if(e.key==='Enter'){ var first=Array.prototype.filter.call(chipsEl.querySelectorAll('.chip'),function(c){ return !c.hidden && !c.classList.contains('nomatch'); })[0]; if(first) first.click(); }
});
chipsEl.addEventListener('click',function(e){ if(e.target.closest('.chip')) closeDD(); });
$('#ddClear').addEventListener('click',function(){ select(null); closeDD(); });
document.addEventListener('pointerdown',function(e){
  if(!ddMenu.hidden && !ddMenu.contains(e.target) && !ddBtn.contains(e.target)) closeDD();
},true);

function fillIds(ids,arr,obj){ ids.forEach(function(id){ obj[id]=arr; }); return obj; }
var ADAMY={};
fillIds(['prefrontal','parietal','temporal','cingulate','premotor','wernicke','broca','insula'],[0,.5,.75,.9,1],ADAMY);
fillIds(['motor','sensory','occipital','auditory'],[0,.2,.45,.7,.85],ADAMY);
fillIds(['hippocampus','amygdala'],[0,.15,.55,.75,.85],ADAMY);
fillIds(['basal','thalamus','hypothalamus'],[0,0,.3,.55,.7],ADAMY);
fillIds(['midbrain','medulla','snigra'],[0,0,0,.35,.5],ADAMY);
fillIds(['pons','cerebellum'],[0,0,0,.1,.35],ADAMY);
var DIS={
 d_alz:{
  ticks:['Healthy','Preclinical','Mild','Moderate','Severe'],
  stages:[
   {name:'Healthy',sub:'for comparison',summary:'A healthy brain for comparison. Nerve cells communicate normally, and the hippocampus, the brain\u2019s memory hub, works well.',symptoms:['No symptoms']},
   {name:'Preclinical',sub:'years before symptoms',summary:'Amyloid protein starts clumping into plaques across the outer cortex. Tau tangles form inside nerve cells of the inner temporal lobe (entorhinal cortex) and the hippocampus. These changes can begin a decade or more before any symptoms.',symptoms:['Usually no noticeable symptoms','Brain scans or spinal fluid tests can detect the amyloid']},
   {name:'Mild',sub:'early-stage',summary:'Tangles spread through the hippocampus and nearby areas such as the amygdala and the rest of the temporal lobe. The hippocampus begins to shrink, and plaques are now widespread.',symptoms:['Forgetting recent conversations or events','Repeating questions','Misplacing things and getting lost in familiar places','Trouble planning or handling money']},
   {name:'Moderate',sub:'middle-stage',summary:'Damage spreads into the parietal, frontal and wider temporal lobes, which handle language, reasoning and spatial skills. The brain visibly shrinks and the fluid-filled ventricles widen.',symptoms:['Confusion about time and place','Trouble finding words and following conversations','Difficulty recognizing family and friends','Mood and behavior changes, wandering','Needing help with daily tasks like dressing']},
   {name:'Severe',sub:'late-stage',summary:'Tangles reach even the primary movement, touch and vision areas. Widespread loss of nerve cells leaves the brain much smaller, with large ventricles and a badly shrunken hippocampus.',symptoms:['Losing the ability to hold a conversation','Difficulty walking, sitting and eventually swallowing','Needing full-time care','Higher risk of infections such as pneumonia']}
  ],
  overview:'Alzheimer\u2019s is the most common cause of dementia. Two abnormal proteins build up: amyloid forms plaques between nerve cells, and tau forms tangles inside them. Nerve cells lose their connections and die, starting in memory areas and spreading outward in a fairly predictable order.',
  treatment:'There is no cure yet. Some medicines ease memory and thinking symptoms for a time, and newer antibody drugs that clear amyloid can modestly slow the disease when started early.',
  fact:'Tangles spread in such a consistent order that scientists use it to stage the disease. This system is called Braak staging, and the simulation follows it.',
  bodyNote:'The nerves of the body stay healthy in Alzheimer\u2019s. Problems with walking and swallowing late in the disease come from damage in the brain, not in the nerves themselves.',
  damage:{hippocampus:[0,.45,.75,.9,1],amygdala:[0,.25,.6,.8,.95],temporal:[0,.2,.5,.75,.9],wernicke:[0,0,.2,.6,.8],auditory:[0,0,.05,.3,.6],
   parietal:[0,0,.25,.65,.85],cingulate:[0,.05,.4,.7,.85],insula:[0,0,.3,.6,.8],thalamus:[0,0,.25,.45,.6],prefrontal:[0,0,.15,.55,.8],
   premotor:[0,0,.05,.35,.6],broca:[0,0,.1,.45,.7],motor:[0,0,0,.1,.4],sensory:[0,0,0,.15,.45],occipital:[0,0,0,.15,.45],
   basal:[0,0,.05,.2,.35],hypothalamus:[0,0,.1,.25,.4],callosum:[0,0,.1,.3,.5],cerebellum:[0,0,0,.05,.15],
   midbrain:[0,0,.05,.15,.25],pons:[0,.2,.35,.5,.6],medulla:[0,0,.05,.15,.25],snigra:[0,0,0,.1,.2]},
  amyloid:ADAMY, body:{}, slow:{r:[0,0,0,.15,.45],l:[0,0,0,.15,.45]}, tremor:null,
  atrophy:{cortex:0.06,regions:{hippocampus:0.3,amygdala:0.22},vent:[0,.08,.3,.6,1]},
  particles:['amyloid','tau'],
  notes:{hippocampus:'One of the first and hardest-hit areas. Its loss is why forming new memories becomes difficult early on.',
   temporal:'Tangles usually start in the inner temporal lobe, in the entorhinal cortex, the gateway to the hippocampus.',
   amygdala:'Damage here contributes to mood changes, anxiety and agitation.',
   parietal:'Damage affects spatial skills, so people get lost and have trouble judging distances.',
   prefrontal:'Damage affects planning, judgment and behavior.',
   cingulate:'The rear part of the cingulate is one of the earliest areas to show reduced activity on brain scans.',
   pons:'A tiny cluster in the pons called the locus coeruleus is one of the very first places tau appears.',
   motor:'Primary movement areas are spared until late, which is why many people keep walking well into the disease.',
   sensory:'Primary touch areas are spared until late in the disease.',
   occipital:'Primary vision areas are spared until late, though judging depth and recognizing objects can be affected earlier.',
   cerebellum:'Largely spared. Amyloid can reach it late, but it causes little damage here.',
   wernicke:'Damage here makes understanding words harder.',
   n_brain:'The brain is where Alzheimer\u2019s does its damage. Switch to Brain view to see each region.',
   n_cranial:'These nerves stay healthy. Trouble swallowing late in the disease comes from brain damage.'},
  limbNote:'This nerve stays healthy in Alzheimer\u2019s. Late in the disease the brain sends fewer and less coordinated commands, so walking gets harder.'
 },
 d_pd:{
  ticks:['Healthy','Prodromal','Early','Moderate','Advanced'],
  stages:[
   {name:'Healthy',sub:'for comparison',summary:'Dopamine-making nerve cells in the substantia nigra send a steady stream of dopamine to the basal ganglia, keeping movement smooth.',symptoms:['No symptoms']},
   {name:'Prodromal',sub:'years before movement symptoms',summary:'Clumps of a protein called alpha-synuclein, known as Lewy bodies, first appear in the lower brainstem (the medulla and pons), in the smell pathway, and in the nerves of the gut, including the vagus nerve.',symptoms:['Reduced sense of smell','Constipation','Acting out dreams during sleep','Low mood or anxiety']},
   {name:'Early',sub:'movement symptoms begin',summary:'Lewy bodies reach the midbrain, and dopamine cells in the substantia nigra die. By the time movement symptoms appear, roughly half or more of these cells are gone, so the basal ganglia get far less dopamine. Symptoms usually start on one side of the body.',symptoms:['Tremor in one hand at rest','Slower, smaller movements','Stiff muscles','Smaller handwriting and a softer voice']},
   {name:'Moderate',sub:'both sides affected',summary:'Dopamine loss deepens and affects both sides. Lewy bodies spread to the amygdala, thalamus and deeper parts of the temporal lobe. Balance reflexes weaken.',symptoms:['Symptoms on both sides of the body','Balance problems and falls','Shuffling walk','Dizziness when standing up']},
   {name:'Advanced',sub:'late-stage',summary:'Lewy bodies spread into the outer cortex. Many people develop thinking and memory problems, called Parkinson\u2019s disease dementia, and medicines work less consistently.',symptoms:['Freezing in place while walking','Frequent falls, may need a wheelchair','Trouble swallowing and speaking','Hallucinations or dementia in many people']}
  ],
  overview:'Parkinson\u2019s is a movement disorder caused mainly by the loss of dopamine-making nerve cells in the substantia nigra. Without enough dopamine, the basal ganglia cannot smoothly start and control movement. Lewy bodies spread through the nervous system over many years.',
  treatment:'There is no cure yet. Medicines such as levodopa replace dopamine and can greatly improve movement, and deep brain stimulation helps some people. Exercise also helps.',
  fact:'Substantia nigra means \u201cblack substance.\u201d In Parkinson\u2019s it visibly pales as its dark, pigmented cells die, which the simulation shows.',
  bodyNote:'Parkinson\u2019s also affects the body\u2019s automatic nerves: Lewy bodies appear in the vagus nerve and gut, and nerve fibers to the heart are lost, which can cause dizziness on standing. The limb nerves stay healthy; tremor and slowness come from the brain.',
  damage:{medulla:[0,.6,.7,.8,.85],pons:[0,.45,.6,.7,.8],midbrain:[0,.15,.6,.75,.85],snigra:[0,.2,.6,.75,.9],basal:[0,.1,.6,.8,.9],
   amygdala:[0,0,.35,.6,.75],hypothalamus:[0,.1,.3,.45,.6],thalamus:[0,0,.15,.4,.6],cingulate:[0,0,.1,.45,.65],hippocampus:[0,0,.05,.35,.55],
   temporal:[0,0,.05,.3,.5],insula:[0,0,.05,.35,.55],prefrontal:[0,0,0,.15,.55],parietal:[0,0,0,.1,.45],premotor:[0,0,0,.1,.4],
   broca:[0,0,0,.1,.4],wernicke:[0,0,0,.1,.4],motor:[0,0,0,0,.2],sensory:[0,0,0,0,.2],occipital:[0,0,0,0,.2],auditory:[0,0,0,0,.2],cerebellum:[0,0,0,.05,.1]},
  body:{n_vagus:[0,.5,.6,.7,.8],n_sympathetic:[0,.25,.4,.6,.75],n_cord:[0,.1,.2,.3,.35]},
  slow:{r:[0,0,.45,.6,.75],l:[0,0,.1,.45,.65]}, tremor:{r:[0,0,1,1,1],l:[0,0,0,.6,.85]},
  atrophy:{cortex:0.025,regions:{},vent:[0,0,.05,.12,.25]},
  particles:['lewy'], dopamine:true,
  notes:{snigra:'Its dopamine cells die and the area loses its dark pigment. Movement symptoms appear after roughly half or more of these cells are lost.',
   midbrain:'Home of the substantia nigra, where the dopamine cells die.',
   basal:'These cells survive, but they lose their dopamine supply, so movement becomes slow, stiff and shaky. Shown as affected because their signal is missing.',
   medulla:'Lewy bodies often appear first here, in the control center of the vagus nerve.',
   pons:'Lewy bodies here are linked to acting out dreams during sleep.',
   amygdala:'Linked to anxiety, depression and difficulty reading emotions.',
   hypothalamus:'Contributes to changes in sleep, temperature and weight.',
   prefrontal:'Spread here late in the disease is linked to Parkinson\u2019s disease dementia.',
   motor:'The motor cortex itself stays mostly healthy. It still sends commands, but without dopamine the basal ganglia cannot help start and scale them.',
   cerebellum:'Generally spared in Parkinson\u2019s.',
   n_vagus:'Lewy bodies appear early in the vagus nerve and gut nerves. Constipation often starts years before movement symptoms.',
   n_sympathetic:'Sympathetic nerve fibers, especially those to the heart, are lost. This can cause dizziness when standing.',
   n_cord:'Automatic-nerve cells in the spinal cord can also develop Lewy bodies.',
   n_brain:'Dopamine loss in the brain causes the movement symptoms. Switch to Brain view to see it.',
   n_cranial:'Smell loss is an early sign, because Lewy bodies affect the smell pathway (not shown). Facial expression and voice can soften because of the brain\u2019s movement circuits.'},
  limbNote:'This nerve is healthy. The tremor, slowness and stiffness come from the basal ganglia lacking dopamine. The resting tremor is about 4 to 6 shakes per second and is exaggerated here so you can see it.'
 },
 d_mig:{
  ticks:['Between attacks','Prodrome','Aura','Headache','Postdrome'],
  stages:[
   {name:'Between attacks',sub:'baseline',summary:'Between attacks the brain works normally. Research suggests a migraine brain is more sensitive than average to triggers such as stress, missed sleep, hormone changes or skipped meals.',symptoms:['No symptoms','Many people learn their personal triggers']},
   {name:'Prodrome',sub:'hours to a day or two before',summary:'The hypothalamus becomes active early, sometimes a day or two before the pain. Brain scans show it lighting up along with parts of the brainstem and the emotional (limbic) areas.',symptoms:['Yawning and tiredness','Food cravings','Mood changes','Neck stiffness','Needing to urinate more often']},
   {name:'Aura',sub:'5 to 60 minutes, in about a quarter to a third of people',summary:'A slow wave of electrical activity called cortical spreading depression moves across the cortex at about 3 millimeters per minute: a brief burst of activity followed by a quiet, suppressed period. It usually starts in the visual cortex at the back of one side of the brain, which is why most auras are visual. The wave is sped up here.',symptoms:['Zigzag lines or shimmering spots','A growing blind spot','Tingling that spreads through the hand or face','Sometimes trouble finding words']},
   {name:'Headache',sub:'4 to 72 hours if untreated',summary:'The trigeminal nerve, which supplies the meninges (the brain\u2019s coverings, especially the dura) and their blood vessels, switches on. Its fibers release a chemical called CGRP that inflames and widens the vessels, and pain signals travel through the brainstem and thalamus to the cortex. The pain pathway becomes extra sensitive.',symptoms:['Throbbing pain, often on one side','Pain that gets worse with movement','Sensitivity to light and sound','Nausea or vomiting']},
   {name:'Postdrome',sub:'up to a day or two after',summary:'As the attack fades, many people feel drained. Activity and blood flow in several brain areas take time to settle back to normal.',symptoms:['Tiredness, often called a migraine hangover','Trouble concentrating','Lingering neck stiffness or scalp tenderness','Mood changes']}
  ],
  overview:'Migraine is a common neurological condition, not just a bad headache. Attacks often move through phases: prodrome, aura (in some people), headache and postdrome. It involves the hypothalamus, the brainstem, the cortex, and the trigeminal nerve with the meninges and blood vessels it supplies. The simulation shows a typical attack with aura, but not every attack includes every phase.',
  treatment:'Pain relievers and triptans can stop attacks, and newer medicines that block CGRP, a key pain chemical, can treat or prevent them. Regular sleep and meals and knowing your triggers also help. A sudden, severe or unusual headache needs a doctor right away.',
  fact:'Migraine affects roughly 1 in 7 people worldwide and is about three times more common in women than in men.',
  bodyNote:'The trigeminal nerve, a cranial nerve, carries the head pain. The vagus nerve and brainstem contribute to nausea and slowed digestion, and the top of the spinal cord shares the pain pathway, which is why the neck often hurts.',
  damage:{hypothalamus:[0,.8,.5,.6,.35],thalamus:[0,.25,.3,.85,.35],pons:[0,.35,.3,.8,.3],medulla:[0,.15,.2,.8,.25],midbrain:[0,.2,.2,.6,.2],
   occipital:[0,.1,.55,.45,.3],parietal:[0,0,.3,.3,.25],sensory:[0,0,.25,.35,.2],prefrontal:[0,.2,.1,.35,.55],auditory:[0,0,.05,.5,.15],
   temporal:[0,.1,.1,.3,.25],cingulate:[0,.15,.1,.65,.3],insula:[0,.15,.1,.65,.3],amygdala:[0,.25,.1,.45,.25],hippocampus:[0,.1,0,.15,.15],
   wernicke:[0,0,.2,.05,.15],broca:[0,0,.15,.05,.15],premotor:[0,0,0,.1,.15],motor:[0,0,0,0,.1],cerebellum:[0,.05,.05,.15,.1],basal:[0,.1,.05,.2,.15],
   carotid:[0,0,.1,.9,.25],vertebral:[0,0,.1,.9,.25],willis:[0,0,.1,.9,.25],aca:[0,0,.1,.9,.25],mca:[0,0,.1,.9,.25],pca:[0,0,.1,.9,.25],veins:[0,0,.1,.9,.25],
   dura:[0,0,.15,.95,.3],arachnoid:[0,0,.05,.45,.15],pia:[0,0,.05,.45,.15]},
  body:{n_dura:[0,0,.1,.9,.25],n_arachnoid:[0,0,.05,.4,.1],n_pia:[0,0,.05,.4,.1],n_cranial:[0,.1,.1,1,.3],n_vagus:[0,.15,.15,.6,.15],n_cord:[0,.1,.1,.45,.15],n_sympathetic:[0,.1,.1,.35,.1]},
  slow:null, tremor:null, particles:[], activity:true, wave:true, vessels:true, trig:true, meninges:true, inward:['n_cranial','n_cord'],
  atrophy:{cortex:0,regions:{},vent:[0,0,0,0,0]},
  legendEnds:['Normal','Strongly involved'], noVent:true,
  legendItems:[{c:'#7df9ff',t:'Spreading wave (aura, sped up)'},{c:'#ff8a80',t:'Pain signals (trigeminal nerve)'},{c:'#e63946',t:'Inflamed blood vessels'},{c:'#cfd8e6',t:'Meninges (brain coverings)'}],
  notes:{hypothalamus:'Active early in the prodrome, which may explain yawning, cravings and mood changes. It also helps run the body clock, linking migraine to sleep and hormones.',
   occipital:'The visual cortex is where the aura wave usually begins, causing zigzag lines and blind spots. It also stays extra sensitive to light during the headache.',
   pons:'Parts of the brainstem, including the dorsal pons, are active throughout attacks and may help start or sustain them.',
   medulla:'The trigeminal pain center here receives the head-pain signals, and a nearby area triggers nausea and vomiting.',
   midbrain:'Contains pain-control circuits that work less well during an attack.',
   thalamus:'Relays pain to the cortex. When it becomes sensitized, even a light touch on the skin can hurt, a symptom called allodynia.',
   parietal:'If the aura wave reaches here, people can feel tingling or numbness that spreads across the hand and face.',
   sensory:'Tingling during an aura comes from the wave passing through this touch area, not from the nerves in the hand.',
   auditory:'Extra sensitivity here contributes to sound sensitivity during the headache.',
   cingulate:'Helps create the unpleasant feeling of pain.', insula:'Helps create the unpleasant feeling of pain and contributes to nausea.',
   prefrontal:'Contributes to trouble concentrating, especially in the postdrome.',
   wernicke:'If the aura reaches language areas, finding or understanding words can be hard for a short time.',
   n_cranial:'The trigeminal nerve is the main pain pathway in migraine. Its fibers around the blood vessels of the brain\u2019s coverings release CGRP and send pain signals to the brainstem. Facial nerve branches can also cause tearing or a runny nose.',
   n_vagus:'Contributes to nausea and slowed stomach emptying during attacks.',
   n_cord:'The top of the spinal cord joins the trigeminal pain center, which is why neck pain is common in migraine.',
   n_sympathetic:'Changes in automatic nerve activity can cause paleness, sweating or feeling cold.',
   carotid:'Trigeminal nerve fibers wrap around the blood vessels of the brain\u2019s coverings (the meninges). During the headache they release CGRP, which inflames and widens the vessels and sensitizes the nerves. The middle meningeal artery on the dura shows where this happens.',vertebral:'Trigeminal nerve fibers wrap around the blood vessels of the brain\u2019s coverings (the meninges). During the headache they release CGRP, which inflames and widens the vessels and sensitizes the nerves. The middle meningeal artery on the dura shows where this happens.',willis:'Trigeminal nerve fibers wrap around the blood vessels of the brain\u2019s coverings (the meninges). During the headache they release CGRP, which inflames and widens the vessels and sensitizes the nerves. The middle meningeal artery on the dura shows where this happens.',aca:'Trigeminal nerve fibers wrap around the blood vessels of the brain\u2019s coverings (the meninges). During the headache they release CGRP, which inflames and widens the vessels and sensitizes the nerves. The middle meningeal artery on the dura shows where this happens.',mca:'Trigeminal nerve fibers wrap around the blood vessels of the brain\u2019s coverings (the meninges). During the headache they release CGRP, which inflames and widens the vessels and sensitizes the nerves. The middle meningeal artery on the dura shows where this happens.',pca:'Trigeminal nerve fibers wrap around the blood vessels of the brain\u2019s coverings (the meninges). During the headache they release CGRP, which inflames and widens the vessels and sensitizes the nerves. The middle meningeal artery on the dura shows where this happens.',veins:'Trigeminal nerve fibers wrap around the blood vessels of the brain\u2019s coverings (the meninges). During the headache they release CGRP, which inflames and widens the vessels and sensitizes the nerves. The middle meningeal artery on the dura shows where this happens.',
   dura:'Migraine pain starts here. Trigeminal nerve fibers in the dura, especially around the middle meningeal artery (red), release CGRP during the headache, causing inflammation and sensitized pain signals.',
   arachnoid:'This layer has few pain fibers and plays a smaller part in migraine pain.',pia:'This layer has few pain fibers and plays a smaller part in migraine pain.',
   n_dura:'Pain-sensing trigeminal fibers in the dura are at the heart of migraine headache.',n_arachnoid:'This layer has few pain fibers and plays a smaller part in migraine pain.',n_pia:'This layer has few pain fibers and plays a smaller part in migraine pain.',
   n_brain:'Several brain areas take part in an attack. Switch to Brain view to see them.'},
  limbNote:'Limb nerves are not affected by migraine. Tingling in the hand during an aura comes from the brain\u2019s sensory cortex, not the nerve itself.'
 }
};
/* ------------------------------------------------------------ simulated diseases */
var dView='brain', curDisease=null, D=null, xrayBefore=false, stageT=0, dPlaying=false, dSnap=null, lastSi=-1, tT=0;
var DMG: Record<string, any>={}, dPri=[], dInit=false, dGroup=null, ventMesh=[], dopTubes=[], brainPts={}, bodyPts=null, brainPool=[], bodyPool=[], armPiv=null, miniMats=null;
var CORT_C=new THREE.Vector3(0,0.2,0), dbar=$('#dbar');
var BRAIN_IDS=REGIONS.filter(function(r){ return (r.mode||'brain')==='brain' && (r.kind==='cortex'||r.kind==='deep'||r.kind==='mesh'||r.kind==='cover'); }).map(function(r){ return r.id; });
var NERVE_IDS=REGIONS.filter(function(r){ return r.mode==='nerves'; }).map(function(r){ return r.id; });
var LIMBS=['n_brachial','n_median','n_ulnar','n_radial','n_axillary','n_musculo','n_femoral','n_sciatic','n_tibial','n_fibular','n_obturator','n_lumbar','n_sacral'];
function bodyView(){ return mode==='nerves'||mode==='sections'||(mode==='diseases'&&dView==='body')||(mode==='senses'&&seView==='body'); }
function mix(a,b,t){ return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; }
var HEAT: any[]=[[0,'#d6dbe4'],[0.25,'#ffd166'],[0.5,'#ff9f43'],[0.75,'#e63946'],[1,'#6a0f2a']].map(function(a){ return [a[0],hexArr(a[1])]; });
function heat(d){ d=clamp(d,0,1); for(var i=1;i<HEAT.length;i++){ if(d<=HEAT[i][0]){ var a=HEAT[i-1],b=HEAT[i]; return mix(a[1],b[1],(d-a[0])/(b[0]-a[0])); } } return HEAT[HEAT.length-1][1]; }
var SN_DARK=hexArr('#2a1a17'), SN_PALE=hexArr('#d9cbc4'), NERVE_OK=hexArr('#e8d9a8'), DOP_ON=hexArr('#ffcf56'), DOP_OFF=hexArr('#8a8f98');
var trigTubes=[], dWaveWas=false, WE=hexArr('#e9fdff'), WS=hexArr('#24305e'), TRIG_C=hexArr('#ff8a80');
var PCOL={amyloid:'#7df9ff',tau:'#c77dff',lewy:'#8affc1'}, PNAME={amyloid:'Amyloid plaques',tau:'Tau tangles',lewy:'Lewy bodies'};
function dVal(a){ if(!a) return 0; var s=clamp(stageT,0,4), i=Math.floor(s); if(i>=4) return a[4]; return a[i]+(a[i+1]-a[i])*(s-i); }
function bodyDmg(id){ return id==='n_brain'?(DMG.n_brain||0):dVal(D.body[id]); }
function slowMax(id){ return (LIMBS.indexOf(id)>=0 && D.slow)?Math.max(dVal(D.slow.r),dVal(D.slow.l)):0; }
function scoreOf(id){ return R[id].mode==='nerves'?Math.max(bodyDmg(id),slowMax(id)):(DMG[id]||0); }
function dLabelOK(id){ return id===selected || scoreOf(id)>=0.3; }
function sideOf(m){ var u=m.userData; if(u.side==null){ m.geometry.computeBoundingSphere(); var cx=m.geometry.boundingSphere.center.x; u.side=cx>0.02?1:(cx<-0.02?-1:0); } return u.side; }
function ensureBase(m){ var u=m.userData; if(u.bp) return; u.bp=m.position.clone(); u.bs=m.scale.clone(); m.geometry.computeBoundingBox(); u.bc=m.geometry.boundingBox.getCenter(new THREE.Vector3()).multiply(u.bs).add(u.bp); }
function setShrink(m,f){ ensureBase(m); var u=m.userData; m.scale.copy(u.bs).multiplyScalar(f); m.position.copy(u.bc).add(u.bp.clone().sub(u.bc).multiplyScalar(f)); }
function dColor(id){
  if(id==='snigra') return mix(SN_DARK,SN_PALE,DMG.snigra||0);
  var d=DMG[id]||0, base=mix(HEAT[0][1],hexArr(R[id].color),0.22);
  if(d<0.01) return base;
  return mix(base,heat(Math.max(0.22,d)),Math.min(1,d*5));
}
function initDiseases(){
  if(dInit) return; dInit=true;
  brain.updateMatrixWorld(true); nerveGroup.updateMatrixWorld(true);
  dGroup=new THREE.Group(); dGroup.visible=false; brain.add(dGroup);
  var vmat=new THREE.MeshStandardMaterial({color:'#5aa9e6',transparent:true,opacity:0.55,roughness:0.3,depthWrite:false,morphTargets:true});
  [1,-1].forEach(function(s){
    var c=new THREE.CatmullRomCurve3([[0.06,0.24,0.36],[0.09,0.33,0.15],[0.1,0.34,-0.1],[0.14,0.26,-0.33],[0.24,0.1,-0.38],[0.31,-0.06,-0.22],[0.33,-0.14,-0.02]].map(function(a){ return new THREE.Vector3(s*a[0],a[1],a[2]); }),false,'centripetal');
    var g=new THREE.TubeGeometry(c,60,0.02,10,false), big=new THREE.TubeGeometry(c,60,0.065,10,false);
    g.morphAttributes.position=[big.attributes.position];
    var m=new THREE.Mesh(g,vmat); m.renderOrder=1; dGroup.add(m); ventMesh.push(m);
  });
  [1,-1].forEach(function(s){
    [[[0.06,-0.12,0.04],[0.12,-0.02,0.08],[0.22,0.05,0.11],[0.29,0.08,0.12]],[[0.12,-0.02,0.08],[0.15,0.15,0.2],[0.17,0.28,0.31]]].forEach(function(path){
      var c=new THREE.CatmullRomCurve3(path.map(function(a){ return new THREE.Vector3(s*a[0],a[1],a[2]); }),false,'centripetal');
      var L=c.getLength(), g=new THREE.TubeGeometry(c,30,0.011,8,false);
      var tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; tex.repeat.set(Math.max(1,Math.round(L/0.08)),1);
      var m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#ffcf56',roughness:0.4,emissive:0x000000,emissiveMap:tex}));
      m.userData.tex=tex; m.renderOrder=1; dGroup.add(m); dopTubes.push(m);
    });
  });
  var dot=(function(){ var cv=document.createElement('canvas'); cv.width=cv.height=64; var g2=cv.getContext('2d'), gr=g2.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.55,'rgba(255,255,255,0.95)'); gr.addColorStop(1,'rgba(255,255,255,0)');
    g2.fillStyle=gr; g2.fillRect(0,0,64,64); return new THREE.CanvasTexture(cv); })();
  var fc=new THREE.Vector3(), fn=new THREE.Vector3(), tv=new THREE.Vector3(), per={};
  CORTEX_IDS.forEach(function(id){ per[id]=[]; });
  cortexMeshes.forEach(function(m,mi){ var fr=m.userData.faceReg; for(var f=0;f<fr.length;f++) per[CORTEX_IDS[fr[f]]].push(mi*1e6+f); });
  CORTEX_IDS.forEach(function(id){
    var L=per[id], n=Math.min(L.length,260);
    for(var k=0;k<n;k++){
      var code=L[Math.floor(Math.random()*L.length)], m=cortexMeshes[Math.floor(code/1e6)], f=code%1e6, pos=m.geometry.attributes.position, nor=m.geometry.attributes.normal;
      fc.set(0,0,0); fn.set(0,0,0);
      for(var v=0;v<3;v++){ fc.x+=pos.getX(f*3+v); fc.y+=pos.getY(f*3+v); fc.z+=pos.getZ(f*3+v); fn.x+=nor.getX(f*3+v); fn.y+=nor.getY(f*3+v); fn.z+=nor.getZ(f*3+v); }
      fc.multiplyScalar(1/3); fn.normalize();
      brainPool.push({x:fc.x+fn.x*0.008,y:fc.y+fn.y*0.008,z:fc.z+fn.z*0.008,rid:id,t1:Math.random(),t2:Math.random(),c:CORT_C,cort:true});
    }
  });
  ['cerebellum','midbrain','pons','medulla','snigra','thalamus','hypothalamus','basal','hippocampus','amygdala','cingulate','insula','callosum'].forEach(function(id){
    var ms=R[id].meshes, n=id==='cerebellum'?140:(id==='snigra'?30:55);
    ms.forEach(ensureBase);
    for(var k=0;k<n;k++){
      var m=ms[Math.floor(Math.random()*ms.length)], pos=m.geometry.attributes.position, vi=Math.floor(Math.random()*pos.count);
      tv.fromBufferAttribute(pos,vi).applyMatrix4(m.matrixWorld);
      brainPool.push({x:tv.x,y:tv.y,z:tv.z,rid:id,t1:Math.random(),t2:Math.random(),c:m.userData.bc});
    }
  });
  ['n_vagus','n_sympathetic','n_cord'].forEach(function(id){
    var ms=R[id].meshes, n=id==='n_cord'?40:90;
    for(var k=0;k<n;k++){
      var m=ms[Math.floor(Math.random()*ms.length)], pos=m.geometry.attributes.position, vi=Math.floor(Math.random()*pos.count);
      tv.fromBufferAttribute(pos,vi).applyMatrix4(m.matrixWorld);
      bodyPool.push({x:tv.x,y:tv.y,z:tv.z,rid:id,t1:Math.random()});
    }
  });
  function mk(parent,col,n,size){
    var g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(Math.max(1,n)*3),3)); g.setDrawRange(0,0);
    var p=new THREE.Points(g,new THREE.PointsMaterial({color:col,size:size,map:dot,transparent:true,alphaTest:0.2,depthWrite:false,sizeAttenuation:true}));
    p.frustumCulled=false; p.renderOrder=4; p.visible=false; parent.add(p); return p;
  }
  ['amyloid','tau','lewy'].forEach(function(k){ brainPts[k]=mk(brain,PCOL[k],brainPool.length,0.024); });
  bodyPts=mk(nerveGroup,PCOL.lewy,bodyPool.length,0.03);
  nerveTubes.forEach(function(m){ sideOf(m); m.userData.ph=Math.random()*6.28; });
  armPiv={};
  [['r',1],['l',-1]].forEach(function(a: any){
    var s=a[1], piv=new THREE.Group(); piv.position.set(s*0.43,1.3,0);
    nerveGroup.children.slice().forEach(function(ch){
      if(ch.isGroup || ch.isPoints) return;
      var isBody=!ch.userData.region && ch.material && ch.material.depthWrite===false && Math.abs(ch.material.opacity-0.14)<0.01 && (ch.geometry.computeBoundingSphere(), ch.position.x+ch.geometry.boundingSphere.center.x)*s>0.38;
      var isArm=ch.userData.region && ['n_median','n_ulnar','n_radial','n_axillary','n_musculo'].indexOf(ch.userData.region)>=0 && sideOf(ch)===s;
      if(isBody||isArm){ piv.add(ch); ch.position.x-=s*0.43; ch.position.y-=1.3; }
    });
    nerveGroup.add(piv); armPiv[a[0]]=piv;
  });
  cortexMeshes.forEach(function(m){
    var pz=m.geometry.attributes.position, nf=pz.count/3, fz=new Float32Array(nf);
    for(var f=0;f<nf;f++) fz[f]=(pz.getZ(f*3)+pz.getZ(f*3+1)+pz.getZ(f*3+2))/3;
    m.userData.faceZ=fz;
  });
  function trigTube(pts){
    var c=new THREE.CatmullRomCurve3(pts,false,'centripetal'), L=c.getLength(), g=new THREE.TubeGeometry(c,Math.max(12,Math.round(L*60)),0.012,8,false);
    var tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; tex.repeat.set(Math.max(1,Math.round(L/0.1)),1);
    var m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#ff8a80',roughness:0.4,emissive:0x000000,emissiveMap:tex}));
    m.userData.tex=tex; m.renderOrder=1; m.visible=false; dGroup.add(m); trigTubes.push(m);
  }
  [1,-1].forEach(function(s){
    var G=[0.27,-0.3,0.22], V=function(a){ return new THREE.Vector3(s*a[0],a[1],a[2]); };
    [[[0.12,-0.4,0.02],[0.2,-0.36,0.1],G],[G,[0.24,-0.2,0.55],[0.18,0.05,1.02]],[G,[0.36,-0.3,0.55],[0.4,-0.27,0.8]],[G,[0.4,-0.42,0.38],[0.45,-0.55,0.5]]].forEach(function(pth){ trigTube(pth.map(V)); });
    trigTube([V(G)].concat(SP([lat(0.15,-0.25),lat(0.05,0.1),lat(-0.05,0.4),lat(-0.1,0.6)],s)));
  });
  var mm=R.n_brain.meshes, vc=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.6});
  miniMats={base:mm.map(function(m){ return m.material; }),src:[null,null,'cerebellum','midbrain','pons','medulla','medulla'],
    dz:mm.map(function(m,i){ return i<2?vc:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:0.55}); })};
}
function updateDisease(){
  if(mode!=='diseases' || !D || !dInit) return;
  DMG={}; BRAIN_IDS.forEach(function(id){ DMG[id]=dVal(D.damage[id]); });
  Object.keys(D.damage).forEach(function(id){ if(DMG[id]==null) DMG[id]=dVal(D.damage[id]); });
  var tot=0; CORTEX_IDS.forEach(function(id){ tot+=DMG[id]; });
  var avgC=tot/CORTEX_IDS.length; DMG.n_brain=avgC;
  var fC=1-D.atrophy.cortex*avgC;
  cortexMeshes.forEach(function(m){ m.scale.setScalar(fC); m.position.copy(CORT_C).multiplyScalar(1-fC); });
  var fR={};
  ['hippocampus','amygdala'].forEach(function(id){ fR[id]=1-(D.atrophy.regions[id]||0)*DMG[id]; R[id].meshes.forEach(function(m){ setShrink(m,fR[id]); }); });
  var vt=dVal(D.atrophy.vent); ventMesh.forEach(function(m){ m.morphTargetInfluences[0]=vt; });
  var lv=1-(DMG.snigra||0), dc=mix(DOP_OFF,DOP_ON,lv);
  dopTubes.forEach(function(m){ m.visible=!!D.dopamine; m.material.color.setRGB(dc[0],dc[1],dc[2]); });
  var tc=mix(NERVE_OK,TRIG_C,Math.min(1,dVal(D.body.n_cranial)*1.5));
  trigTubes.forEach(function(m){ m.visible=!!D.trig; m.material.color.setRGB(tc[0],tc[1],tc[2]); });
  applyVisibility();
  var types=D.particles;
  ['amyloid','tau','lewy'].forEach(function(k){
    var P=brainPts[k], on=types.indexOf(k)>=0 && dView==='brain'; P.visible=on; if(!on) return;
    var arr=P.geometry.attributes.position.array, n=0;
    for(var i=0;i<brainPool.length;i++){
      var q=brainPool[i], dens, t=(k==='tau')?q.t2:q.t1;
      if(k==='amyloid') dens=dVal(D.amyloid[q.rid])*0.85;
      else if(k==='tau') dens=(DMG[q.rid]||0)*0.7;
      else dens=(q.rid==='basal'?0:(DMG[q.rid]||0))*0.8;
      if(t>=dens) continue;
      var f=q.cort?fC:(fR[q.rid]||1);
      arr[n*3]=q.c.x+(q.x-q.c.x)*f; arr[n*3+1]=q.c.y+(q.y-q.c.y)*f; arr[n*3+2]=q.c.z+(q.z-q.c.z)*f; n++;
    }
    P.geometry.setDrawRange(0,n); P.geometry.attributes.position.needsUpdate=true;
  });
  bodyPts.visible=types.indexOf('lewy')>=0 && dView==='body';
  if(bodyPts.visible){
    var ba=bodyPts.geometry.attributes.position.array, bn=0;
    for(var j=0;j<bodyPool.length;j++){ var b=bodyPool[j]; if(b.t1<bodyDmg(b.rid)*0.8){ ba[bn*3]=b.x; ba[bn*3+1]=b.y; ba[bn*3+2]=b.z; bn++; } }
    bodyPts.geometry.setDrawRange(0,bn); bodyPts.geometry.attributes.position.needsUpdate=true;
  }
  var cand=(dView==='brain'?BRAIN_IDS:NERVE_IDS).slice();
  cand.sort(function(a,b){ return scoreOf(b)-scoreOf(a); });
  dPri=cand;
  applyColors();
}
function applyDiseaseColors(){
  if(!D || !dInit) return;
  var st=CORTEX_IDS.map(function(id){ var c=dColor(id); if(id===selected) c=mix(c,[1,1,1],0.25); else if(id===hovered) c=mix(c,[1,1,1],0.15); return c; });
  var wA=(D.wave && dView==='brain')?Math.max(0,1-Math.abs(stageT-2)*1.6):0, zf=-1.12+((tT*0.32)%1.35);
  cortexMeshes.forEach(function(m,mi){
    var col=m.geometry.attributes.color, fr=m.userData.faceReg, vr=m.userData.vReg, v2=m.userData.vReg2, vm=m.userData.vMix, fu=m.userData.fUni, a=col.array, fz=m.userData.faceZ, useW=(wA>0.01 && mi===0 && fz);
    for(var f=0;f<fr.length;f++) for(var kq=0;kq<3;kq++){
      var c=cCol(st,vr,v2,vm,f*3+kq), r0=c[0], g0=c[1], b0=c[2];
      if(useW){
        var dz=zf-fz[f];
        if(dz>=0 && dz<0.09){ var t=wA*(1-0.4*dz/0.09); r0+=(WE[0]-r0)*t; g0+=(WE[1]-g0)*t; b0+=(WE[2]-b0)*t; }
        else if(dz>=0.09){ var t2=wA*0.75*Math.exp(-(dz-0.09)/0.45); r0+=(WS[0]-r0)*t2; g0+=(WS[1]-g0)*t2; b0+=(WS[2]-b0)*t2; }
      }
      var o=f*9+kq*3; a[o]=r0;a[o+1]=g0;a[o+2]=b0;
    }
    col.needsUpdate=true;
  });
  BRAIN_IDS.forEach(function(id){
    var r=R[id]; if(r.kind==='cortex') return;
    var c=dColor(id), k=(id===selected)?0.3:(id===hovered?0.15:0), seen=[];
    r.meshes.forEach(function(m){ if(m.userData.keep){ m.material.emissive.setRGB(0,0,0); return; } if(seen.indexOf(m.material)>=0) return; seen.push(m.material); m.material.color.setRGB(c[0],c[1],c[2]); m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k); });
  });
  NERVE_IDS.forEach(function(id){
    if(id==='n_brain') return;
    var bd=bodyDmg(id), c=bd>0.02?mix(NERVE_OK,heat(Math.max(0.25,bd)),Math.min(1,bd*4)):NERVE_OK.slice();
    if(id===selected) c=mix(c,[1,1,1],0.3); else if(id===hovered) c=mix(c,[1,1,1],0.15);
    R[id].meshes.forEach(function(m){
      m.material.color.setRGB(c[0],c[1],c[2]); if(!m.userData.tex) m.material.emissive.setRGB(0,0,0);
      var sl=(LIMBS.indexOf(id)>=0 && D.slow)?dVal(D.slow[(m.userData.side||1)>0?'r':'l']):0;
      m.userData.dRate=D.activity?1+1.5*bd:Math.max(0,1-Math.max(bd,sl)); m.userData.dJit=sl>0.05; m.userData.dDir=(D.inward && D.inward.indexOf(id)>=0)?-1:1;
    });
  });
  R.n_brain.meshes.forEach(function(m,i){
    m.material=miniMats.dz[i];
    if(i>=2){ var c=dColor(miniMats.src[i]); if(selected==='n_brain') c=mix(c,[1,1,1],0.25); m.material.color.setRGB(c[0],c[1],c[2]); }
  });
}
function applyVisibility(){
  brain.visible=(mode==='brain' || (mode==='diseases' && dView==='brain') || (mode==='senses' && seView==='head') || (mode==='think' && tView==='cerebrum') || mode==='sleep' || mode==='mind'); nerveGroup.visible=bodyView();
  spineGroup.visible=(mode==='spine'); crossGroup.visible=(sView==='cross'); wholeGroup.visible=(sView==='whole');
  var spSel=(selected && R[selected] && R[selected].kind==='path')?selected:null;
  pathTubes.forEach(function(m){ m.visible=showAllPaths || m.userData.region===spSel; });
  REGIONS.forEach(function(r){ if(r.kind==='tract'){ var v=tractVisible(r.id); r.meshes.forEach(function(m){ m.visible=v; }); } });
  vesselMeshes.forEach(function(v){ v.visible=(mode==='diseases')?!!(D && D.vessels && dView==='brain'):(mode!=='senses' && mode!=='think' && mode!=='hw' && mode!=='sleep' && mode!=='mind' && vesselsOn && !bpShown && !cnShown && !fluidShown); });
  var mv=menVisible(); menMeshes.forEach(function(m){ m.visible=mv && layerOn[m.userData.region]; });
  Object.keys(MEN_N).forEach(function(id){ R[id].meshes.forEach(function(m){ m.visible=mode!=='senses' && layerOn[MEN_N[id]]; }); });
  applySenseVis(); applyThinkVis(); applyHWVis(); applySleepVis(); applyMindVis();
  R.sc_csf.meshes.forEach(function(m){ m.visible=layerOn.arachnoid; });
  updateLayerCard();
}
function setPlayIcon(){
  var b=$('#dPlay');
  b.innerHTML=dPlaying?'<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  b.setAttribute('aria-label',dPlaying?'Pause':'Play the progression');
}
function updateStageUI(force){
  var si=Math.round(clamp(stageT,0,4)), stg=D.stages[si];
  $('#dStage').textContent=stg.name; $('#dSub').textContent=R[curDisease].short+', '+stg.sub;
  var tk=$('#dTicks');
  if(force){ tk.innerHTML=''; D.ticks.forEach(function(t,i){ var sp=document.createElement('button'); sp.textContent=t; sp.addEventListener('click',function(){ setStage(i); }); tk.appendChild(sp); }); $('#dLegend').innerHTML=legendHTML(); }
  Array.prototype.forEach.call(tk.children,function(c,i){ c.classList.toggle('on',i===si); });
  $('#dSlider').value=stageT;
  lastSi=si;
}
function onStageChanged(){
  $('#dSlider').value=stageT;
  updateDisease();
  var si=Math.round(clamp(stageT,0,4));
  if(si!==lastSi){ updateStageUI(false); if(panel.classList.contains('open')) fillDPanel(); }
}
function setStage(n){ dPlaying=false; setPlayIcon(); dSnap=clamp(n,0,4); }
function dStep(d){ setStage(Math.round(clamp(stageT,0,4))+d); }
function dFrame(dt){
  tT+=dt;
  if(dPlaying){ stageT=Math.min(4,stageT+dt*0.4); if(stageT>=4){ dPlaying=false; setPlayIcon(); } onStageChanged(); }
  else if(dSnap!==null){ var dd=dSnap-stageT; if(Math.abs(dd)<0.01){ stageT=dSnap; dSnap=null; } else stageT+=Math.sign(dd)*Math.min(Math.abs(dd),dt*3); onStageChanged(); }
  if(armPiv){
    var w=tT*2*Math.PI*5, ar=D.tremor?dVal(D.tremor.r)*0.028:0, al=D.tremor?dVal(D.tremor.l)*0.022:0;
    armPiv.r.rotation.set(0.5*ar*Math.sin(w+1.3),0,ar*Math.sin(w));
    armPiv.l.rotation.set(0.5*al*Math.sin(w*1.07+0.4),0,-al*Math.sin(w*1.07));
  }
  if(D.dopamine){
    var lv=1-(DMG.snigra||0), k=0.9*lv;
    dopTubes.forEach(function(m){ m.userData.tex.offset.x-=dt*0.7*(0.3+0.7*lv); m.material.emissive.setRGB(k,0.85*k,0.45*k); });
  }
  if(D.wave){ var wOn=(dView==='brain' && Math.abs(stageT-2)<0.62); if(wOn||dWaveWas) applyColors(); dWaveWas=wOn; }
  if(D.meninges && dView==='brain'){
    var hM=Math.max(0,1-Math.abs(stageT-3)*1.4), thM=Math.pow(0.5+0.5*Math.sin(tT*2*Math.PI*1.1),2), km=hM*(0.25+0.5*thM);
    R.dura.meshes.forEach(function(m){ if(m.userData.keep) m.material.emissive.setRGB(0.3+1.2*km,0.08,0.08); else m.material.emissive.setRGB(km,0.18*km,0.15*km); });
  }
  if(D.vessels && dView==='brain'){
    var hA=Math.max(0,1-Math.abs(stageT-3)*1.4), th=Math.pow(0.5+0.5*Math.sin(tT*2*Math.PI*1.1),2), inv=hA*(0.45+0.55*th);
    vesselMeshes.forEach(function(v){ if(!v.visible) return; var kk=0.12+1.1*inv; if(flowOn) v.userData.tex.offset.x-=dt*0.3; v.material.emissive.setRGB(kk,0.22*kk,0.18*kk); });
    trigTubes.forEach(function(m){ var k2=0.15+1.3*inv; m.material.emissive.setRGB(k2,0.3*k2,0.3*k2); m.userData.tex.offset.x+=dt*(0.3+1.6*hA); });
  }
}
function enterDiseases(){
  initDiseases();
  if(!curDisease) curDisease='d_alz';
  D=DIS[curDisease];
  dbar.hidden=false; app.classList.add(dView==='body'?'dview-body':'dview-brain');
  dGroup.visible=true;
  xrayBefore=xray; setXray(true);
  updateStageUI(true); setPlayIcon();
  updateDisease();
  app.style.setProperty('--dbh',dbar.offsetHeight+'px');
  if(sideLayout()){ fillDPanel(); panel.classList.add('open'); app.classList.add('panel-open'); }
}
function leaveDiseases(){
  dPlaying=false; dSnap=null; selected=null;
  panel.classList.remove('open'); app.classList.remove('panel-open','dview-brain','dview-body');
  dbar.hidden=true;
  setXray(xrayBefore);
  if(!dInit) return;
  dGroup.visible=false;
  cortexMeshes.forEach(function(m){ m.scale.setScalar(1); m.position.set(0,0,0); });
  ['hippocampus','amygdala'].forEach(function(id){ R[id].meshes.forEach(function(m){ setShrink(m,1); }); });
  ['amyloid','tau','lewy'].forEach(function(k){ brainPts[k].visible=false; }); bodyPts.visible=false;
  armPiv.r.rotation.set(0,0,0); armPiv.l.rotation.set(0,0,0);
  R.n_brain.meshes.forEach(function(m,i){ m.material=miniMats.base[i]; });
}
function setDisease(id){
  curDisease=id; D=DIS[id]; selected=null; dPlaying=false; dSnap=null;
  updateStageUI(true); setPlayIcon(); updateDisease(); refreshUI();
}
function setDView(v){
  if(v===dView) return;
  dView=v; selected=null;
  app.classList.toggle('dview-brain',v==='brain'); app.classList.toggle('dview-body',v==='body');
  $('#dvBrain').classList.toggle('on',v==='brain'); $('#dvBody').classList.toggle('on',v==='body');
  $('#dvBrain').setAttribute('aria-selected',v==='brain'?'true':'false'); $('#dvBody').setAttribute('aria-selected',v==='body'?'true':'false');
  applyVisibility(); setHover(null); updateDisease(); resetView(); layout();
  if(panel.classList.contains('open')) fillDPanel();
}
function showDPanel(){ fillDPanel(); panel.classList.add('open'); app.classList.add('panel-open'); updateViewTargets(); }
function dSelect(id){
  if(id && R[id].kind==='disease'){ setDisease(id); showDPanel(); return; }
  if(id){ var isBody=R[id].mode==='nerves'; if(isBody && dView!=='body') setDView('body'); else if(!isBody && dView!=='brain') setDView('brain'); }
  if(id && R[id].kind==='deep' && !xray) setXray(true);
  selected=id||null;
  if(id) focusOn(R[id]);
  showDPanel(); refreshUI();
}
function levelText(d){ if(D && D.activity) return d<0.05?'Not involved':(d<0.3?'Slightly involved':(d<0.6?'Involved':'Strongly involved')); return d<0.05?'Not affected yet':(d<0.3?'Mildly affected':(d<0.6?'Moderately affected':'Severely affected')); }
function statusOf(id){
  if(R[id].mode==='nerves'){ var bd=bodyDmg(id), sl=slowMax(id); if(sl>0.05 && bd<0.05) return 'Nerve healthy, movement commands slowed'; return levelText(bd); }
  if(id==='snigra') return 'Dopamine cells lost: about '+Math.round((DMG.snigra||0)*100)+'%';
  if(id==='basal' && curDisease==='d_pd') return 'Dopamine shortage: '+levelText(DMG.basal||0).toLowerCase();
  return levelText(DMG[id]||0);
}
function legendHTML(){
  var ends=D.legendEnds||['Healthy','Severely affected'];
  var h='<div class="lg-bar"></div><div class="lg-ends"><span>'+ends[0]+'</span><span>'+ends[1]+'</span></div><div class="lg-dots">';
  (D.legendItems||[]).forEach(function(it){ h+='<span><i style="background:'+it.c+'"></i>'+it.t+'</span>'; });
  D.particles.forEach(function(k){ h+='<span><i style="background:'+PCOL[k]+'"></i>'+PNAME[k]+'</span>'; });
  if(D.dopamine) h+='<span><i style="background:#ffcf56"></i>Dopamine signals</span>';
  if(!D.noVent) h+='<span><i style="background:#5aa9e6"></i>Fluid spaces</span>';
  h+='</div>';
  return h;
}
function el(tag,cls?,text?){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
function fillDPanel(){
  if(!D) return;
  $('#pMore').hidden=true; $('#hFuncs').hidden=$('#pFuncs').hidden=false;
  var dz=R[curDisease], si=Math.round(clamp(stageT,0,4)), stg=D.stages[si], tree=$('#pTree'), bd=$('#pBadge');
  tree.innerHTML=''; tree.hidden=false; $('#pJump').hidden=true;
  $('#bPrev').textContent='Earlier stage'; $('#bNext').textContent='Later stage';
  $('#bPrev').disabled=(si===0); $('#bNext').disabled=(si===4);
  function list(arr){ var ul=$('#pFuncs'); ul.innerHTML=''; arr.forEach(function(t){ ul.appendChild(el('li',null,t)); }); }
  if(!selected){
    panel.style.setProperty('--rc',dz.color);
    $('#pName').textContent=dz.name; $('#pWhere').textContent='Stage: '+stg.name+' ('+stg.sub+')';
    bd.textContent='Simulation. Drag the stage slider or press play to watch it progress.'; bd.hidden=false;
    $('#pSummary').textContent=stg.summary;
    $('#hFuncs').textContent=si===0?'Symptoms':'Common symptoms at this stage'; list(stg.symptoms);
    $('#hDamage').textContent='Treatment'; $('#pDamage').textContent=D.treatment;
    $('#pFact').textContent=D.fact;
    tree.appendChild(el('h3',null,'How to read the model'));
    var lg=el('div','lg'); lg.innerHTML=legendHTML(); tree.appendChild(lg);
    var top=(dView==='brain'?BRAIN_IDS:NERVE_IDS).filter(function(id){ return scoreOf(id)>=0.05; }).sort(function(a,b){ return scoreOf(b)-scoreOf(a); }).slice(0,5);
    if(top.length){
      tree.appendChild(el('h3',null,D.activity?'Most involved right now':'Most affected right now'));
      var kd=el('div','kids');
      top.forEach(function(id){ var b=el('button','chip'); b.style.setProperty('--c',R[id].color); b.innerHTML='<i class="dot"></i>'; b.appendChild(document.createTextNode(R[id].short)); b.addEventListener('click',function(){ dSelect(id); }); kd.appendChild(b); });
      tree.appendChild(kd);
    }
    tree.appendChild(el('h3',null,'About '+dz.short)); tree.appendChild(el('p','dmg',D.overview));
    tree.appendChild(el('h3',null,'In the rest of the nervous system')); tree.appendChild(el('p','dmg',D.bodyNote));
    tree.appendChild(el('p','note-s','A simplified teaching model. Every person\u2019s disease is different, and this is not medical advice.'));
  } else {
    var r=R[selected], d=scoreOf(selected);
    panel.style.setProperty('--rc',r.color);
    $('#pName').textContent=r.name; $('#pWhere').textContent=dz.short+', '+stg.name.toLowerCase()+' stage';
    bd.textContent=statusOf(selected); bd.hidden=false;
    var note=D.notes[selected];
    if(!note){
      if(r.mode==='nerves' && LIMBS.indexOf(selected)>=0) note=D.limbNote;
      else if(D.activity) note=d<0.05?'Not involved in this phase.':'Active in this phase of the attack.';
      else if(r.mode==='nerves') note=d<0.05?'This nerve stays healthy at this stage.':'Affected by '+dz.short.replace(' disease','')+' at this stage.';
      else note=d<0.05?'Not affected yet at this stage of '+dz.short+'.':'Affected by '+dz.short+' at this stage. As damage grows here, the abilities below become harder.';
    }
    $('#pSummary').textContent=note;
    $('#hFuncs').textContent='What this part normally does'; list(r.funcs);
    $('#hDamage').textContent='At this stage';
    $('#pDamage').textContent=D.activity?(d<0.05?'Working normally.':(d<0.3?'Slightly more active than usual.':(d<0.6?'Clearly involved in the attack.':'Strongly involved in the attack.'))):d<0.05?'Still working normally.':(d<0.3?'Early changes, usually with little effect on its job.':(d<0.6?'Noticeably affected, and its abilities are declining.':'Badly affected, and its abilities are seriously reduced.'));
    $('#pFact').textContent=r.fact;
    var back=el('button','dd-clear','\u2190 Back to '+dz.short+' overview'); back.addEventListener('click',function(){ dSelect(null); }); tree.appendChild(back);
  }
  $('#scroll').scrollTop=0;
}
$('#dPlay').addEventListener('click',function(){
  if(dPlaying) dPlaying=false; else { if(stageT>=3.99) stageT=0; dPlaying=true; dSnap=null; }
  setPlayIcon();
});
$('#dSlider').addEventListener('input',function(){ dPlaying=false; dSnap=null; setPlayIcon(); stageT=parseFloat(this.value); onStageChanged(); });
$('#dSlider').addEventListener('change',function(){ dSnap=Math.round(stageT); });
// keys move one whole stage at a time (the slider's fine steps would snap straight back)
$('#dSlider').addEventListener('keydown',function(e){ var d={ArrowRight:1,ArrowUp:1,PageUp:1,ArrowLeft:-1,ArrowDown:-1,PageDown:-1}[e.key];
  if(e.key==='Home'){ e.preventDefault(); setStage(0); } else if(e.key==='End'){ e.preventDefault(); setStage(4); } else if(d){ e.preventDefault(); dStep(d); } });
$('#dvBrain').addEventListener('click',function(){ setDView('brain'); });
$('#dvBody').addEventListener('click',function(){ setDView('body'); });
$('#dInfo').addEventListener('click',function(){ selected=null; showDPanel(); refreshUI(); });

/* ------------------------------------------------------------ senses of the mind */
// Panel content for each sense. Geometry is built lazily in buildSenses().
var SENSE={
 se_all:{se:'all',
  count:'For centuries people have spoken of five senses. Scientists now recognize more, because each sense is defined by its own receptors and pathways to the brain. This model covers ten: vision, hearing, balance, smell, taste, touch, temperature, pain, body position and internal senses. Counting each receptor type separately, some scientists list twenty or more.',
  steps:['Transduction: receptors turn light, sound, chemicals, pressure or temperature into electrical signals.',
   'Coding: how strong a stimulus is shows in how fast neurons fire and how many fire. What kind of stimulus it is shows in which neurons fire.',
   'Relay: almost every sense passes through the thalamus, which also filters what reaches awareness. Smell is the main exception.',
   'Primary cortex: most senses have a primary area that keeps a map of its receptors, such as the map of the retina, the pitch map of the cochlea and the map of the body.',
   'Association areas: later areas recognize objects, faces, words and places, and link them to memories and meaning.',
   'Integration: multisensory areas, such as the superior colliculus, the posterior parietal cortex and the superior temporal sulcus, combine the senses into one experience.'],
  proc:['Prediction: many scientists think the brain constantly predicts what it expects to sense and pays most attention to the difference. This makes perception fast, but it also explains many illusions.',
   'Attention: the brain cannot process everything at once. Attention strengthens important signals and weakens the rest.',
   'Adaptation: steady signals fade, like the feeling of your clothes, so that changes stand out.',
   'Binding: signals that arrive at the same time and from the same place are linked, so a dog’s bark seems to come from its moving mouth.',
   'Cross-talk: the senses influence each other. In the McGurk effect, seeing lips say “ga” while hearing “ba” makes many people hear “da.”'],
  impact:['Sensory experience in childhood wires the sensory areas of the brain, with sensitive periods when input matters most.',
   'The brain stays adaptable. When one sense is lost, other senses can use its cortex, and practice enlarges the brain’s sensory maps.',
   'The senses do not switch off in sleep. The thalamus turns down most input, yet an alarm or the sound of your own name can still wake you.']},
 se_vision:{se:'head',areas:['occipital','thalamus','midbrain'],main:['occipital'],
  receptors:['The cornea and lens bend light to focus an upside-down image on the retina, the light-sensitive layer at the back of the eye.',
   'Rods, about 90 to 120 million in each eye, work in dim light and see only shades of gray.',
   'Cones, about 6 million in each eye, work in bright light and give color vision. Three types respond best to short (blue), medium (green) and long (red) wavelengths.',
   'The fovea, a tiny pit in the center of the retina, is packed with cones and gives the sharpest vision.',
   'Light changes a pigment inside each rod or cone, which changes the cell’s electrical signal. Layers of retinal neurons process it, and ganglion cells send it out of the eye.'],
  steps:['Ganglion cell fibers leave each eye at the optic disc as the optic nerve (cranial nerve II). The disc has no photoreceptors, which creates a blind spot.',
   'At the optic chiasm, fibers from the inner (nasal) half of each retina cross to the other side. Fibers from the outer half stay on the same side.',
   'As a result, each optic tract carries the opposite half of what you see: the tract on the right carries the left half of the visual field.',
   'Most fibers end in the lateral geniculate nucleus (LGN) of the thalamus. Some go to the midbrain (superior colliculus and pretectum) to guide eye movements and the pupil reflex.',
   'From the LGN, the optic radiation fans back to the primary visual cortex (V1) in the occipital lobe. Its lower fibers loop forward through the temporal lobe first (Meyer’s loop).'],
  proc:['V1 detects edges, angles, motion and color in small patches of the scene, laid out as a map of the retina.',
   'Two main streams carry the information forward. The ventral “what” stream in the temporal lobe recognizes objects and faces. The dorsal “where and how” stream in the parietal lobe tracks position and motion and guides reaching.',
   'The brain fills in the blind spot, combines the two eyes’ slightly different views into depth, and keeps colors looking stable under different lighting.',
   'In humans, vision uses more of the cortex than any other sense.'],
  impact:['Early visual experience wires the visual cortex. A child whose eye is blurred or misaligned can develop amblyopia (“lazy eye”) if it is not treated early.',
   'Special retinal ganglion cells that contain melanopsin send light signals to the hypothalamus, which uses them to set the body clock.',
   'In people born blind, the visual cortex is put to work for other tasks, such as reading Braille by touch.',
   'What you see strongly steers attention and can override other senses, as in the ventriloquist effect.']},
 se_hearing:{se:'head',areas:['auditory','temporal','wernicke','thalamus','midbrain','pons','medulla'],main:['auditory','temporal'],
  receptors:['The outer ear funnels sound into the ear canal, and the eardrum vibrates.',
   'Three tiny bones in the middle ear, the malleus, incus and stapes, pass the vibration to the inner ear and increase its pressure about 20 times, so it can move the fluid inside.',
   'The stapes pushes on the oval window of the snail-shaped, fluid-filled cochlea and sets up a wave along the basilar membrane.',
   'High pitches move the base of the membrane and low pitches move its tip, so the cochlea sorts sound by pitch.',
   'About 3,500 inner hair cells send sound signals to the brain, and about 12,000 outer hair cells act as amplifiers. When their tiny hairs bend, ion channels open and the cell signals the nerve.'],
  steps:['Signals travel along the cochlear part of the vestibulocochlear nerve (cranial nerve VIII) to the cochlear nuclei in the brainstem.',
   'Many fibers then cross to the other side. The superior olivary nuclei compare the timing and loudness of sound at the two ears to work out where it came from.',
   'Signals rise through the lateral lemniscus to the inferior colliculus in the midbrain.',
   'They reach the medial geniculate nucleus (MGN) of the thalamus.',
   'Finally they reach the primary auditory cortex on the upper surface of the temporal lobe (Heschl’s gyrus).'],
  proc:['The auditory cortex keeps the pitch map from the cochlea, with low and high tones in different places.',
   'Because the pathways cross at several levels, each ear sends signals to both sides of the brain.',
   'Surrounding areas recognize patterns such as voices, music and everyday sounds. In most people, areas on the left side, including Wernicke’s area, specialize in understanding speech.',
   'The brain can follow one voice in a noisy room (the “cocktail party effect”) by using location, pitch and attention.'],
  impact:['Hearing in early childhood is essential for learning to speak, which is why newborns are screened for hearing loss.',
   'A sudden loud sound triggers a fast startle reflex through the brainstem, and sounds also reach the amygdala, which gives them emotional power.',
   'Music activates the brain’s reward areas and can trigger the release of dopamine.',
   'Hearing loss in later life is linked to a higher risk of dementia, and hearing aids may help reduce that risk.']},
 se_balance:{se:'head',areas:['parietal','insula','thalamus','cerebellum','pons','medulla','midbrain'],main:['cerebellum'],
  receptors:['Three fluid-filled semicircular canals, set at right angles to each other, sense turning of the head in any direction.',
   'When the head turns, the fluid in a canal lags behind and bends the hair cells in a jelly-like flap called the cupula.',
   'Two sacs, the utricle and the saccule, sense gravity and straight-line movement, such as tilting your head or speeding up in a car or elevator.',
   'In these sacs, tiny calcium carbonate crystals called otoconia rest on a jelly layer. Their weight pulls on the hair cells beneath when the head tilts or moves.'],
  steps:['Signals travel along the vestibular part of cranial nerve VIII to the vestibular nuclei in the brainstem.',
   'Some fibers go straight to the cerebellum, which fine-tunes balance and eye movements.',
   'The vestibular nuclei connect to the nuclei that move the eyes, keeping your gaze steady as your head moves (the vestibulo-ocular reflex).',
   'Pathways down the spinal cord adjust the posture muscles that keep you upright.',
   'Signals also reach the thalamus and then vestibular areas of the cortex around the back of the insula and the parietal lobe.'],
  proc:['The brain combines vestibular signals with vision and body position sense to work out how you are moving.',
   'Unlike most senses, balance has no single primary cortex. Several areas share the work, mainly around the posterior insula and the parietal lobe.',
   'When the senses disagree, for example when reading in a moving car, the conflict can cause motion sickness.'],
  impact:['The vestibulo-ocular reflex is one of the fastest reflexes in the body, reacting in about 10 milliseconds.',
   'Vestibular signals help the hippocampus build your mental map of places.',
   'After an inner-ear injury, the brain can learn to compensate over weeks. Vestibular rehabilitation exercises are built on this ability.']},
 se_smell:{se:'head',areas:['prefrontal','amygdala','hippocampus'],main:['amygdala','hippocampus'],
  receptors:['A small patch of olfactory epithelium in the roof of the nasal cavity holds millions of olfactory receptor neurons.',
   'Humans have about 400 kinds of working odor receptors, and each neuron makes just one kind.',
   'Each odor activates a particular combination of receptor types, like a code, which lets people tell apart a huge number of smells.',
   'Smells also reach the nose from the back of the mouth while you eat, which is why food tastes flat when your nose is blocked.',
   'Olfactory receptor neurons are replaced throughout life, roughly every one to two months.'],
  steps:['Fibers from the receptor neurons pass up through tiny holes in the cribriform plate of the skull. Together they form the olfactory nerve (cranial nerve I).',
   'They connect in the olfactory bulb, where all fibers from neurons with the same receptor type meet in the same small clusters, called glomeruli.',
   'The olfactory tract carries the signals back along the underside of the frontal lobe.',
   'Signals reach the piriform cortex (the primary smell cortex), the amygdala, and the entorhinal cortex, which feeds the hippocampus.',
   'From there, signals reach the orbitofrontal cortex, partly through the thalamus, where smell becomes conscious and is combined with taste into flavor.'],
  proc:['Because smell connects directly to the amygdala and hippocampus, odors can trigger strong emotions and vivid memories.',
   'The orbitofrontal cortex identifies smells, judges whether they are pleasant, and combines smell with taste into flavor.',
   'The brain quickly adapts to steady smells, so you stop noticing the smell of your own home.'],
  impact:['Smells that signal danger, like smoke or spoiled food, trigger quick protective reactions.',
   'In some people, losing the sense of smell is one of the earliest signs of Parkinson’s or Alzheimer’s disease.',
   'Newborn babies can recognize their mother by smell.']},
 se_taste:{se:'head',areas:['insula','thalamus','prefrontal','medulla','pons','midbrain'],main:['insula'],
  receptors:['Adults have roughly 2,000 to 8,000 taste buds. Most sit in bumps called papillae: fungiform papillae on the front of the tongue, foliate papillae on the sides, and a V-shaped row of large circumvallate papillae at the back.',
   'Each taste bud holds about 50 to 150 taste receptor cells, which are replaced every one to two weeks.',
   'Five basic tastes are recognized: sweet, salty, sour, bitter and umami (savory).',
   'Sweet, umami and bitter are detected by receptor proteins that set off chemical signals inside the cell. Salty and sour are detected through ion channels that let sodium or hydrogen ions in.',
   'Every area of the tongue can detect all five tastes. The old “tongue map” is a myth.'],
  steps:['Front two-thirds of the tongue: the facial nerve (cranial nerve VII), through a branch called the chorda tympani, which passes through the middle ear.',
   'Back third of the tongue: the glossopharyngeal nerve (IX).',
   'Throat and epiglottis: the vagus nerve (X).',
   'All three reach the nucleus of the solitary tract in the medulla.',
   'Signals rise on the same side to the thalamus (ventral posteromedial nucleus), then to the primary taste cortex in the insula and the nearby frontal operculum.',
   'The orbitofrontal cortex combines taste with smell, texture and temperature into flavor.'],
  proc:['The insula identifies the taste and how strong it is. The orbitofrontal cortex judges how pleasant it is, which depends on hunger: a food tastes less rewarding once you have eaten your fill of it.',
   'Most of what people call taste is really flavor, which depends heavily on smell.',
   'The brainstem uses taste to trigger reflexes such as salivating, swallowing and gagging on bitter or spoiled food.'],
  impact:['Sweet and umami tastes signal energy and protein, salty signals needed minerals, and bitter and sour tastes can warn of poisons or spoiled food.',
   'Taste triggers the release of saliva and digestive juices even before food reaches the stomach.',
   'People who taste certain bitter compounds strongly, sometimes called supertasters, often dislike bitter vegetables.']},
 se_touch:{se:'body',areas:['sensory','parietal','thalamus','medulla','pons','midbrain'],main:['sensory'],
  receptors:['Merkel cells sense steady pressure and fine detail, such as the dots of Braille.',
   'Meissner corpuscles sense light touch and slipping, such as an object sliding in your grip.',
   'Pacinian corpuscles, deeper in the skin, sense vibration.',
   'Ruffini endings sense skin stretch, which helps you sense the position of your fingers and hand.',
   'Receptors around hair follicles sense hairs moving. Slow C-tactile fibers in hairy skin respond to gentle stroking, the kind of touch people find comforting.',
   'Pressing on a receptor stretches ion channels such as PIEZO2, which opens them and starts a nerve signal.'],
  steps:['Fast, myelinated nerve fibers carry the signal through a peripheral nerve to a dorsal root ganglion beside the spinal cord.',
   'The fibers enter the cord and rise on the same side in the dorsal column, without stopping.',
   'In the medulla they connect in the gracile nucleus (from the legs) or the cuneate nucleus (from the arms).',
   'The next fibers cross to the other side and rise as the medial lemniscus.',
   'They reach the ventral posterolateral nucleus of the thalamus, which sends them to the primary touch cortex (postcentral gyrus). Touch from the face uses the trigeminal nerve and a neighboring nucleus of the thalamus.'],
  proc:['The touch cortex holds a map of the body, often drawn as a “homunculus,” with huge areas for the fingertips, lips and tongue.',
   'Nearby parietal areas combine touch with position sense, so you can recognize objects by feel alone.',
   'The brain predicts the touch caused by your own movements and turns it down, which is why you cannot tickle yourself.'],
  impact:['Gentle touch can lower stress and supports bonding. Skin-to-skin contact helps newborns stay warm and calm.',
   'Practice reshapes the touch map. In skilled string players, the brain area for the fingers of the hand on the strings is larger than usual.',
   'After an amputation, the touch map can reorganize, which is linked to phantom limb sensations.']},
 se_temp:{se:'body',areas:['sensory','insula','thalamus','hypothalamus','medulla','pons','midbrain'],main:['hypothalamus'],
  receptors:['Temperature is sensed by free nerve endings in the skin, not by special capsules.',
   'Heat-sensing endings use channels such as TRPV1, which opens above about 43 °C. Capsaicin, the chemical in chili peppers, opens the same channel, so peppers taste hot.',
   'Cold-sensing endings use TRPM8, which opens below about 25 °C and is also opened by menthol.',
   'The skin has more cold spots than warm spots.',
   'Temperature receptors respond most strongly to change, so a swimming pool feels cold at first and then comfortable.'],
  steps:['Thin, slower nerve fibers (A-delta fibers for cold, C fibers for warmth) carry signals through a peripheral nerve to the dorsal root ganglion.',
   'They connect with neurons in the dorsal horn of the spinal cord.',
   'The next fibers cross to the other side of the cord and rise in the spinothalamic tract.',
   'They reach the thalamus, which sends them to the posterior insula and the touch cortex.',
   'A branch through the brainstem reaches the hypothalamus, the body’s thermostat.'],
  proc:['The posterior insula forms a temperature map of the body and helps decide whether a temperature feels comfortable.',
   'The hypothalamus combines skin temperature with sensors that measure the temperature of the blood. It triggers shivering, sweating, or changes in skin blood flow.',
   'Whether warmth feels pleasant depends on your body’s state: a warm bath feels wonderful when you are cold but unpleasant when you are overheated.'],
  impact:['Temperature sense drives behavior that protects the body, like putting on a coat or moving into the shade.',
   'Very hot or very cold temperatures also switch on pain pathways, which protects the skin from burns and frostbite.']},
 se_pain:{se:'body',areas:['sensory','insula','cingulate','thalamus','amygdala','midbrain','pons','medulla'],main:['cingulate'],
  receptors:['Nociceptors are free nerve endings found in the skin, muscles, joints, bones and organs.',
   'Fast, thin A-delta fibers carry sharp “first” pain. Slow C fibers carry dull, burning “second” pain.',
   'Damaged tissue releases chemicals that make nociceptors more sensitive, which is why an injury stays tender.',
   'Itch is a related sense. Itch-sensing nerve fibers respond to substances such as histamine and travel a similar route to the brain.'],
  steps:['Signals travel through a peripheral nerve and dorsal root ganglion into the dorsal horn of the spinal cord.',
   'In the dorsal horn, signals can be turned up or down before they rise. Touch signals and pathways from the brain can “close the gate” on pain.',
   'The next fibers cross to the other side and rise in the spinothalamic tract (anterolateral system).',
   'Branches reach the brainstem, including the periaqueductal gray, which can switch on the body’s own pain relief.',
   'The thalamus sends signals to the touch cortex, which works out where it hurts and what kind of pain it is, and to the insula and anterior cingulate cortex, which make it feel unpleasant.'],
  proc:['Pain is built by the brain, not simply measured. Attention, mood, expectation and past experience all change how much something hurts.',
   'The brain can release its own painkillers, called endorphins, and send signals down to the dorsal horn to block pain.',
   'Reflexes in the spinal cord pull your hand away from a hot stove even before you feel the pain.'],
  impact:['Pain grabs attention powerfully and creates lasting memories that help people avoid danger in the future.',
   'Long-lasting pain can make the nervous system oversensitive, which is part of chronic pain.',
   'Pain from organs is often felt in areas of skin that share the same spinal segments, such as heart pain felt in the left arm.']},
 se_proprio:{se:'body',areas:['sensory','parietal','cerebellum','thalamus','medulla','pons','midbrain'],main:['parietal','cerebellum'],
  receptors:['Muscle spindles inside muscles sense how long a muscle is and how fast its length is changing.',
   'Golgi tendon organs, where muscle joins tendon, sense how hard a muscle is pulling.',
   'Receptors in joints and in stretched skin add information about joint angles, especially near the limits of movement.',
   'The PIEZO2 channel is essential: people with rare genetic changes in it have very poor body position sense.'],
  steps:['Large, very fast nerve fibers carry the signals through peripheral nerves into the spinal cord.',
   'For conscious awareness, signals rise in the dorsal column, cross in the medulla, and reach the thalamus and then the touch and parietal cortex, like fine touch.',
   'For automatic control, signals travel up the spinocerebellar tracts to the cerebellum on the same side, without reaching awareness.',
   'In the spinal cord itself, muscle spindle signals drive reflexes such as the knee jerk.'],
  proc:['The cerebellum compares the movement you planned with the movement that actually happened and corrects errors as you move.',
   'The parietal lobe combines position sense with vision and touch to build a map of your body and the feeling that your body is your own.',
   'The brain also predicts the results of your own movements, so it knows where your arm is going even before the signals arrive.'],
  impact:['Without proprioception, moving smoothly needs constant watching, and in the dark a person may be unable to stand or walk.',
   'Balance training, dance and sports sharpen position sense and help prevent repeat injuries to joints such as the ankle.',
   'In the rubber hand illusion, seeing a fake hand stroked in time with your hidden real hand can make it feel like your own, which shows how the brain combines the senses.']},
 se_intero:{se:'body',areas:['insula','cingulate','hypothalamus','amygdala','thalamus','medulla','pons'],main:['medulla','pons'],
  receptors:['Stretch receptors (baroreceptors) in the carotid arteries and the aorta sense blood pressure with every heartbeat.',
   'Chemoreceptors in the carotid bodies and the brainstem sense oxygen, carbon dioxide and acid in the blood.',
   'Stretch receptors in the lungs, stomach and bladder sense how full they are.',
   'Sensors in the gut wall detect nutrients, and hormones from the gut and fat tissue also report on hunger and fullness.',
   'Sensors in the liver track blood sugar and nutrients, and sensors in the kidneys respond to pressure and chemical changes.',
   'Stretch sensors in the heart\u2019s atria sense blood volume, and receptors in the airways and esophagus trigger coughing and swallowing.',
   'Small nerve endings in muscles sense the chemical changes of exercise, which you feel as effort and fatigue. Similar endings in the skin report warmth, itch and gentle touch as part of the body\u2019s condition.',
   'Some internal sensors sit inside the brain itself, in small areas with no blood\u2013brain barrier. The OVLT and subfornical organ sense blood salt and the hormone angiotensin and trigger thirst, and the area postrema detects toxins in the blood and triggers nausea.',
   'The arcuate nucleus of the hypothalamus reads hunger and fullness hormones, such as ghrelin from the stomach and leptin from fat tissue.',
   'Temperature-sensing neurons in the hypothalamus monitor the warmth of the blood.'],
  steps:['Most signals from the heart, lungs and gut travel up the vagus nerve, and some up the glossopharyngeal nerve, to the nucleus of the solitary tract in the medulla. The cell bodies of these sensory neurons sit in the nodose and petrosal ganglia just below the skull.',
   'Other signals, such as pain from the heart, gut and kidneys, travel with the sympathetic nerves into the thoracic and upper lumbar spinal cord. Signals from the bladder and lower bowel enter the sacral cord.',
   'Spinal visceral fibers pass through the sympathetic chain without stopping and have their cell bodies in the dorsal root ganglia. Some pain from the pelvic and abdominal organs also rises in a pathway near the middle of the dorsal columns. Signals from the diaphragm travel in the phrenic nerve to segments C3 to C5. Signals from muscles and skin about the body\u2019s condition enter lamina I of the dorsal horn, cross, and rise in the spinothalamic tract.',
   'The brainstem passes the signals to the parabrachial nucleus in the pons, the hypothalamus and the amygdala.',
   'The thalamus relays them to the posterior insula, which maps the body’s inner state.',
   'The anterior insula and the anterior cingulate cortex turn this into feelings and urges, such as hunger, thirst or noticing a racing heart.'],
  proc:['Most internal signals are handled automatically. The brainstem and hypothalamus adjust heart rate, breathing, digestion and hormones without you noticing.',
   'The insula combines inner signals with emotion and context, which helps explain why feelings like anxiety come with body sensations.',
   'The brain predicts the body’s needs, for example raising your heart rate as you stand up so you do not feel faint.',
   'Reflex loops close in the brainstem. In the baroreflex, a rise in blood pressure sensed in the carotid sinus and aortic arch makes the solitary nucleus slow the heart through the vagus nerve within a heartbeat or two.',
   'Bladder-filling signals reach the periaqueductal gray and the pontine micturition center, which coordinates emptying when the time is right.',
   'In the insula, signals are refined from back to front: the posterior insula maps raw body signals, and the anterior insula links them with emotion and awareness.'],
  impact:['Internal senses drive basic motivations such as eating, drinking, breathing and resting.',
   'People differ in how accurately they can sense their own heartbeat. Differences in interoception are being studied in anxiety, depression and eating disorders.',
   'Slow, deep breathing changes the signals from the lungs and heart and can calm the body’s stress response.']}
};
var SENSE_IDS=['se_vision','se_hearing','se_balance','se_smell','se_taste','se_touch','se_temp','se_pain','se_proprio','se_intero'];
var PRIORITY_SE=SENSE_IDS.slice();
var seView='head', senseBuilt=false, senseHead=new THREE.Group(), senseBody=new THREE.Group(), sensePaths=[], sensePickHead=[], sensePickBody=[], stnEls=[], seAnch={head:{},body:{}};
var SENSE_C=new THREE.Vector3(0,-0.28,0.02), DEF_SE={az:50*Math.PI/180,el:12*Math.PI/180}, seXrayBefore=false, fadeMats=null;
senseHead.visible=false; senseBody.visible=false; scene.add(senseHead); nerveGroup.add(senseBody);
function isSense(id){ return !!(id && SENSE[id]); }
function buildSenses(){
  if(senseBuilt) return; senseBuilt=true;
  function V(a){ return new THREE.Vector3(a[0],a[1],a[2]); }
  // a point inside the brainstem: t runs from the top of the midbrain (0) to the bottom of the medulla (1);
  // ax and az are fractions of the local radius (+z is the front, -z the back)
  function S(t,ax,az){ var c=stemCurve.getPointAt(t), r=0.12*stemTaper(t); return [c.x+ax*r,c.y,c.z+az*r]; }
  function cortex(dir,s,lift?){ var p=surfacePoint(dir,s,lift==null?-0.04:lift); return [p.x,p.y,p.z]; }
  function B2(p){ return [p[0]*0.16,1.8+p[1]*0.16,p[2]*0.16]; }   // brain coordinates -> the small brain in the body model
  function reg(id,m,view,kind,parent?){
    m.userData={region:id,sense:true,view:view,kind:kind,tex:m.userData.tex,base:[m.material.color.r,m.material.color.g,m.material.color.b]};
    if(kind==='path'){ sensePaths.push(m); m.renderOrder=6; }
    R[id].meshes.push(m); (parent||(view==='head'?senseHead:senseBody)).add(m);
    (view==='head'?sensePickHead:sensePickBody).push(m); return m;
  }
  function path(id,pts,view?,rad?){
    view=view||'head';
    var col=R[id].color, c=new THREE.CatmullRomCurve3(pts.map(V),false,'centripetal'), L=c.getLength();
    var tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; tex.repeat.set(Math.max(1,Math.round(L/(view==='head'?0.14:0.2))),1);
    var m=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(10,Math.round(L*(view==='head'?60:40))),(rad||(view==='head'?0.011:0.008))*1.4,8,false),
      new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1,emissiveMap:tex,roughness:0.4}));
    m.userData.tex=tex; return reg(id,m,view,'path');
  }
  function mat(c,o?){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.5},o||{})); }
  function organ(id,geo,m,pos?,scl?,view?){ var o=new THREE.Mesh(geo,m); if(pos) o.position.set(pos[0],pos[1],pos[2]); if(scl) o.scale.set(scl[0],scl[1],scl[2]); return reg(id,o,view||'head','organ'); }
  function sph(r,w?,h?){ return new THREE.SphereGeometry(r,w||24,h||16); }
  function stations(id,view,list){ list.forEach(function(st){
    var el=document.createElement('div'); el.className='label stn'; el.style.setProperty('--c',R[id].color); el.innerHTML='<i class="dot"></i>'; el.appendChild(document.createTextNode(st[0]));
    labelsEl.appendChild(el); stnEls.push({el:el,p:V(st[1]),id:id,view:view}); }); }
  function bothSides(fn){ [1,-1].forEach(fn); }

  // shared landmarks (brain coordinates; +x is the person's left)
  var VPL=function(s){ return [s*0.17,0.08,-0.1]; }, VPM=function(s){ return [s*0.12,0.08,-0.05]; };
  var LGN=function(s){ return [s*0.23,0.03,-0.16]; }, MGN=function(s){ return [s*0.18,0.04,-0.2]; };
  var InsA=function(s){ return [s*0.55,0.03,0.17]; }, InsP=function(s){ return [s*0.56,0.02,-0.04]; };
  var ACC=function(s){ return [s*0.06,0.42,0.42]; }, HYP=function(s){ return [s*0.07,-0.04,0.2]; }, AMY=function(s){ return [s*0.33,-0.2,0.19]; };
  var OFC=function(s){ return cortex([0.3,-0.5,0.81],s,-0.03); };
  var S1hand=function(s){ return cortex([0.83,0.55,-0.09],s); }, S1leg=function(s){ return cortex([0.33,0.93,-0.15],s); };
  var V1up=function(s){ return cortex([0.2,0.12,-0.97],s,-0.05); }, V1lo=function(s){ return cortex([0.2,-0.08,-0.97],s,-0.05); };
  var A1=function(s){ return cortex([0.97,-0.2,0.05],s,-0.1); }, SPL=function(s){ return cortex([0.45,0.75,-0.48],s); };
  var NTS=function(s){ return S(0.78,s*0.35,-0.6); }, PB=function(s){ return S(0.32,s*0.6,-0.6); };

  /* ---- see-through head */
  var skin=new THREE.MeshStandardMaterial({color:'#9fb3d1',transparent:true,opacity:0.1,roughness:0.8,depthWrite:false});
  function shell(geo,p,sc?){ var m=new THREE.Mesh(geo,skin); m.position.set(p[0],p[1],p[2]); if(sc) m.scale.set(sc[0],sc[1],sc[2]); m.renderOrder=9; senseHead.add(m); return m; }
  shell(sph(1,40,28),[0,0.08,-0.03],[0.98,0.9,1.2]);
  shell(sph(1,36,24),[0,-0.62,0.6],[0.66,0.72,0.62]);
  shell(new THREE.CylinderGeometry(0.42,0.46,0.9,28,1,true),[0,-1.3,-0.2]);
  shell(sph(1,20,14),[0,-0.53,1.24],[0.09,0.19,0.13]);   // nose

  /* ---- vision: eyes, optic nerves, chiasm, tracts, LGN, radiations, V1 */
  bothSides(function(s){
    var E=[s*0.4,-0.32,1.05];
    organ('se_vision',sph(0.15,32,24),mat('#f4f1ec',{transparent:true,opacity:0.55,depthWrite:false}),E);              // sclera
    var ret=organ('se_vision',new THREE.SphereGeometry(0.146,32,16,0,Math.PI*2,0,Math.PI*0.5),mat('#e8743b',{side:THREE.DoubleSide}),E);
    ret.rotation.x=-Math.PI/2;                                                                                              // retina lines the back half
    organ('se_vision',sph(0.012),mat('#ffd166'),[E[0],E[1],E[2]-0.143]);                                                 // fovea
    organ('se_vision',sph(0.014),mat('#fff3d6'),[s*0.37,E[1]+0.01,E[2]-0.14]);                                          // optic disc, toward the nose
    organ('se_vision',new THREE.RingGeometry(0.028,0.062,36),mat('#5b7fa6',{side:THREE.DoubleSide}),[E[0],E[1],E[2]+0.138]);
    organ('se_vision',new THREE.CircleGeometry(0.028,28),mat('#111318',{side:THREE.DoubleSide}),[E[0],E[1],E[2]+0.139]);
    organ('se_vision',sph(1),mat('#d8ecff',{transparent:true,opacity:0.6}),[E[0],E[1],E[2]+0.112],[0.045,0.045,0.022]); // lens
    organ('se_vision',sph(0.08,24,16),mat('#bfe3ff',{transparent:true,opacity:0.25,depthWrite:false}),[E[0],E[1],E[2]+0.085]); // cornea
    var into=[s*0.04,-0.24,0.33];
    path('se_vision',[[s*0.37,-0.31,0.9],[s*0.3,-0.29,0.72],[s*0.17,-0.26,0.48],into]);                                  // optic nerve
    path('se_vision',[into,[s*0.06,-0.237,0.26],[s*0.13,-0.2,0.15],[s*0.2,-0.13,0.0],[s*0.235,-0.05,-0.1],LGN(s)],'head',0.008);   // outer (temporal) fibers stay
    path('se_vision',[into,[0,-0.233,0.29],[-s*0.055,-0.233,0.255],[-s*0.125,-0.205,0.155],[-s*0.195,-0.135,0.01],[-s*0.228,-0.055,-0.095],LGN(-s)],'head',0.008); // inner (nasal) fibers cross
    path('se_vision',[LGN(s),[s*0.3,0.1,-0.3],[s*0.29,0.13,-0.6],V1up(s)],'head',0.009);                                 // optic radiation
    path('se_vision',[LGN(s),[s*0.3,-0.06,-0.06],[s*0.36,-0.1,0.06],[s*0.38,-0.08,-0.15],[s*0.33,-0.02,-0.5],V1lo(s)],'head',0.009); // Meyer's loop
    path('se_vision',[[s*0.2,-0.13,0.0],[s*0.1,-0.07,-0.06],S(0.04,s*0.35,-0.85)],'head',0.006);                         // to superior colliculus
  });
  stations('se_vision','head',[['Retina',[0.4,-0.32,0.9]],['Optic nerve (II)',[0.3,-0.29,0.72]],['Optic chiasm: inner fibers cross',[0,-0.24,0.3]],
    ['Optic tract',[0.2,-0.13,0.0]],['LGN of the thalamus',LGN(1)],['Superior colliculus',S(0.04,0.35,-0.85)],['Optic radiation',[0.3,0.1,-0.32]],['Meyer’s loop',[0.36,-0.1,0.06]],['Primary visual cortex (V1)',V1up(1)]]);

  /* ---- hearing and balance: outer, middle and inner ear */
  bothSides(function(s){
    var skinM=mat('#e7b9a0',{transparent:true,opacity:0.8});
    var pin=organ('se_hearing',new THREE.TorusGeometry(0.1,0.022,10,28,Math.PI*1.6),skinM,[s*0.97,-0.36,-0.07],[1,1.35,0.9]);
    pin.rotation.set(0,s*Math.PI/2,Math.PI*0.75);                                                                       // the helix of the outer ear
    organ('se_hearing',sph(0.035),skinM,[s*0.97,-0.5,-0.05],[0.6,1,0.8]);                                              // ear lobe
    var canal=new THREE.CatmullRomCurve3([[s*0.97,-0.42,-0.04],[s*0.82,-0.425,-0.035],[s*0.68,-0.43,-0.04]].map(V));
    organ('se_hearing',new THREE.TubeGeometry(canal,16,0.022,10,false),mat('#c98f7a',{transparent:true,opacity:0.6,side:THREE.DoubleSide}));
    var drum=organ('se_hearing',new THREE.CircleGeometry(0.032,24),mat('#d9c6a5',{side:THREE.DoubleSide}),[s*0.675,-0.43,-0.04]); drum.rotation.y=Math.PI/2;
    var bone=mat('#efe2c4');
    [[[s*0.668,-0.415,-0.04],[s*0.645,-0.39,-0.045]],[[s*0.645,-0.39,-0.045],[s*0.625,-0.405,-0.055]],[[s*0.625,-0.405,-0.055],[s*0.6,-0.425,-0.05]]].forEach(function(b){
      organ('se_hearing',new THREE.TubeGeometry(new THREE.LineCurve3(V(b[0]),V(b[1])),2,0.006,6,false),bone); });    // malleus, incus, stapes
    // cochlea: about 2.5 turns, apex pointing forward and outward
    var C=V([s*0.52,-0.47,0.0]), ax=new THREE.Vector3(s*0.45,-0.2,0.87).normalize(), u=new THREE.Vector3().crossVectors(ax,new THREE.Vector3(0,1,0)).normalize(), w=new THREE.Vector3().crossVectors(ax,u), sp=[];
    for(var i=0;i<=60;i++){ var t=i/60, a=t*2.5*Math.PI*2, r=0.055*(1-0.72*t); sp.push(C.clone().addScaledVector(ax,0.05*t-0.02).addScaledVector(u,r*Math.cos(a)).addScaledVector(w,r*Math.sin(a))); }
    organ('se_hearing',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp),140,0.011,8,false),mat('#f6c453',{roughness:0.35}));
    // vestibule (utricle and saccule) and three semicircular canals at right angles
    var bal=mat('#7fdc9a',{roughness:0.35});
    organ('se_balance',sph(1),bal,[s*0.565,-0.44,-0.07],[0.03,0.024,0.026]);
    organ('se_balance',sph(1),bal,[s*0.56,-0.47,-0.055],[0.022,0.018,0.02]);
    var lat_=organ('se_balance',new THREE.TorusGeometry(0.04,0.007,8,32,Math.PI*1.6),bal,[s*0.61,-0.43,-0.11]); lat_.rotation.x=Math.PI/2;
    var ant=organ('se_balance',new THREE.TorusGeometry(0.042,0.007,8,32,Math.PI*1.6),bal,[s*0.575,-0.37,-0.07]); ant.rotation.y=s*Math.PI/4;
    var pos=organ('se_balance',new THREE.TorusGeometry(0.042,0.007,8,32,Math.PI*1.6),bal,[s*0.585,-0.38,-0.15]); pos.rotation.y=-s*Math.PI/4;
    // auditory pathway
    var CN=S(0.6,s*0.85,-0.5), SO=function(k){ return S(0.52,k*0.4,0.15); }, IC=S(0.12,s*0.35,-0.85);
    path('se_hearing',[[s*0.47,-0.465,-0.03],[s*0.33,-0.5,-0.07],[s*0.2,-0.54,-0.1],CN]);
    path('se_hearing',[CN,S(0.56,s*0.65,-0.1),SO(s)],'head',0.007);
    path('se_hearing',[CN,S(0.56,s*0.3,0.3),S(0.54,0,0.38),SO(-s)],'head',0.007);                                        // trapezoid body: crosses
    path('se_hearing',[SO(s),S(0.42,s*0.78,-0.1),S(0.25,s*0.72,-0.5),IC],'head',0.008);                                   // lateral lemniscus
    path('se_hearing',[IC,[s*0.1,0.0,-0.24],MGN(s)],'head',0.008);
    path('se_hearing',[MGN(s),[s*0.3,0.02,-0.12],[s*0.42,-0.04,-0.02],A1(s)],'head',0.009);                              // auditory radiation
    // vestibular pathway
    var VN=S(0.6,s*0.6,-0.65);
    path('se_balance',[[s*0.55,-0.43,-0.09],[s*0.35,-0.48,-0.12],[s*0.2,-0.53,-0.14],VN]);
    path('se_balance',[VN,[s*0.16,-0.49,-0.27],[s*0.22,-0.45,-0.38]],'head',0.008);                                      // to the cerebellum
    path('se_balance',[VN,S(0.45,s*0.15,-0.55),S(0.25,s*0.12,-0.45),S(0.08,s*0.08,-0.3)],'head',0.007);                  // to eye movement nuclei
    path('se_balance',[VN,S(0.8,s*0.5,-0.2),S(1.0,s*0.5,0.0)],'head',0.007);                                             // down the spinal cord
    path('se_balance',[VN,S(0.4,s*0.6,-0.3),S(0.15,s*0.5,-0.2),[s*0.18,0.07,-0.12],[s*0.35,0.06,-0.1],InsP(s)],'head',0.007); // thalamus to vestibular cortex
  });
  stations('se_hearing','head',[['Outer ear',[0.98,-0.3,-0.07]],['Eardrum and middle ear bones',[0.66,-0.4,-0.04]],['Cochlea',[0.53,-0.47,0.02]],['Cochlear nerve (VIII)',[0.33,-0.5,-0.07]],
    ['Cochlear nuclei',S(0.6,0.85,-0.5)],['Superior olive: signals cross',S(0.54,0,0.38)],['Inferior colliculus',S(0.12,0.35,-0.85)],['MGN of the thalamus',MGN(1)],['Auditory cortex',A1(1)]]);
  stations('se_balance','head',[['Semicircular canals',[0.6,-0.36,-0.12]],['Utricle and saccule',[0.565,-0.46,-0.06]],['Vestibular nerve (VIII)',[0.35,-0.48,-0.12]],['Vestibular nuclei',S(0.6,0.6,-0.65)],
    ['Cerebellum',[0.22,-0.45,-0.38]],['Eye movement nuclei',S(0.08,0.08,-0.3)],['To the spinal cord',S(1.0,0.5,0.0)],['Thalamus',[0.18,0.07,-0.12]],['Vestibular cortex',InsP(1)]]);

  /* ---- smell: olfactory epithelium, cribriform plate, bulbs, tracts */
  organ('se_smell',new THREE.BoxGeometry(0.22,0.42,0.55),mat('#9fc7e8',{transparent:true,opacity:0.14,depthWrite:false}),[0,-0.56,0.95]);   // nasal cavity
  organ('se_smell',new THREE.BoxGeometry(0.12,0.008,0.3),mat('#efe7d6',{transparent:true,opacity:0.7}),[0,-0.29,0.8]);                     // cribriform plate
  bothSides(function(s){
    var olf=mat('#c77dff');
    organ('se_smell',sph(1),olf,[s*0.035,-0.37,0.86],[0.028,0.012,0.09]);                                               // olfactory epithelium
    organ('se_smell',sph(1),olf,[s*0.055,-0.235,0.71],[0.022,0.018,0.07]);                                              // olfactory bulb
    [0.8,0.86,0.92].forEach(function(z,k){ path('se_smell',[[s*0.035,-0.36,z],[s*0.045,-0.3,z-0.04],[s*0.055,-0.245,0.66+0.04*k]],'head',0.004); }); // olfactory nerve fibers
    var PIR=[s*0.25,-0.2,0.27];
    path('se_smell',[[s*0.055,-0.235,0.65],[s*0.08,-0.235,0.5],[s*0.12,-0.235,0.38],[s*0.2,-0.22,0.32],PIR],'head',0.009);  // olfactory tract, lateral stria
    path('se_smell',[PIR,AMY(s),[s*0.33,-0.24,0.1],[s*0.32,-0.27,0.03]],'head',0.007);                                    // amygdala, entorhinal cortex
    path('se_smell',[PIR,[s*0.24,-0.16,0.45],OFC(s)],'head',0.007);                                                      // orbitofrontal cortex
  });
  stations('se_smell','head',[['Olfactory epithelium',[0.035,-0.38,0.86]],['Cribriform plate',[0,-0.29,0.93]],['Olfactory bulb',[0.055,-0.235,0.71]],['Olfactory tract',[0.1,-0.235,0.45]],
    ['Piriform cortex',[0.25,-0.2,0.27]],['Amygdala',AMY(1)],['Entorhinal cortex',[0.32,-0.27,0.03]],['Orbitofrontal cortex',OFC(1)]]);

  /* ---- taste: tongue and papillae, cranial nerves VII, IX and X */
  var TC=[0,-0.92,0.72], TR=[0.24,0.075,0.42];
  organ('se_taste',sph(1,40,24),mat('#e8838f',{roughness:0.6}),TC,TR);
  function topY(x,z){ var q=1-Math.pow(x/TR[0],2)-Math.pow((z-TC[2])/TR[2],2); return TC[1]+TR[1]*Math.sqrt(Math.max(0,q)); }
  var pap=[], pm=mat('#ffb3c1');
  for(var k=0;k<34;k++){ var zz=0.8+Math.random()*0.32, xx=(Math.random()*2-1)*0.17*Math.sqrt(Math.max(0.05,1-Math.pow((zz-0.72)/0.42,2))); var m0=new THREE.Mesh(sph(0.008,8,6)); m0.position.set(xx,topY(xx,zz),zz); pap.push(m0); }
  organ('se_taste',mergeMeshes(pap),pm); pap.forEach(function(q){ q.geometry.dispose(); });                             // fungiform papillae
  for(var v=0;v<9;v++){ var f=(v-4)/4, vz=0.42+0.09*Math.abs(f), vx=0.15*f; organ('se_taste',sph(0.016,12,8),mat('#ff8fa3'),[vx,topY(vx,vz),vz]); }  // circumvallate V
  bothSides(function(s){ for(var r=0;r<4;r++) organ('se_taste',new THREE.BoxGeometry(0.008,0.03,0.012),pm,[s*0.215,-0.915,0.5+r*0.025]); }); // foliate folds
  var epi=organ('se_taste',sph(1),mat('#e8838f'),[0,-0.98,0.22],[0.07,0.05,0.015]); epi.rotation.x=-0.6;                   // epiglottis
  bothSides(function(s){
    path('se_taste',[[s*0.1,-0.86,0.95],[s*0.18,-0.87,0.7],[s*0.28,-0.8,0.45],[s*0.42,-0.62,0.18],[s*0.6,-0.45,0.0],[s*0.5,-0.42,-0.01],[s*0.32,-0.5,-0.05],S(0.58,s*0.9,0.0),NTS(s)],'head',0.008); // VII, chorda tympani
    path('se_taste',[[s*0.1,-0.86,0.48],[s*0.2,-0.9,0.3],[s*0.25,-0.85,0.05],[s*0.25,-0.75,-0.12],S(0.72,s*0.95,-0.1),NTS(s)],'head',0.008);  // IX
    path('se_taste',[[s*0.03,-0.96,0.24],[s*0.12,-1.0,0.12],[s*0.24,-0.9,-0.05],[s*0.26,-0.77,-0.16],S(0.78,s*0.95,-0.15),S(0.82,s*0.35,-0.6)],'head',0.008); // X
    path('se_taste',[NTS(s),S(0.55,s*0.4,-0.3),S(0.3,s*0.35,-0.1),S(0.08,s*0.3,0.0),VPM(s)],'head',0.008);                // central tegmental tract, same side
    path('se_taste',[VPM(s),[s*0.3,0.08,0.05],[s*0.45,0.06,0.12],InsA(s)],'head',0.009);
    path('se_taste',[InsA(s),[s*0.42,-0.02,0.4],OFC(s)],'head',0.007);
  });
  stations('se_taste','head',[['Taste buds (front two-thirds)',[0.1,-0.86,0.95]],['Circumvallate papillae',[0.1,-0.86,0.46]],['Chorda tympani (VII)',[0.42,-0.62,0.18]],['Glossopharyngeal nerve (IX)',[0.25,-0.85,0.05]],
    ['Vagus nerve (X)',[0.2,-0.95,0.0]],['Nucleus of the solitary tract',NTS(1)],['Thalamus (VPM)',VPM(1)],['Taste cortex (insula)',InsA(1)],['Orbitofrontal cortex',OFC(1)]]);

  /* ---- body senses: the brain end of each pathway (head view) */
  // touch: from a hand on the +x side; dorsal column, cuneate nucleus, crosses in the medulla
  var touchB=[[S(1.0,0.25,-0.55),S(0.9,0.3,-0.72),S(0.8,0,-0.3),S(0.7,-0.15,0.05),S(0.45,-0.3,0.0),S(0.2,-0.45,-0.1),VPL(-1)],[VPL(-1),[-0.3,0.3,-0.08],S1hand(-1)]];
  // temperature: from a hand on the -x side; already crossed in the cord, so it arrives on the +x side
  var tempB=[[S(1.0,0.6,0.1),S(0.75,0.8,0.0),S(0.45,0.75,-0.05),S(0.2,0.55,-0.1),VPL(1)],[VPL(1),[0.32,0.28,-0.08],S1hand(1)],[VPL(1),[0.36,0.06,-0.06],InsP(1)],
    [S(0.75,0.8,0.0),PB(1),S(0.1,0.3,0.25),HYP(1)]];
  // pain: from a foot on the +x side; arrives on the -x side
  var painB=[[S(1.0,-0.6,0.1),S(0.75,-0.8,0.0),S(0.45,-0.75,-0.05),S(0.2,-0.55,-0.1),VPL(-1)],[VPL(-1),[-0.22,0.35,-0.1],S1leg(-1)],[VPL(-1),[-0.38,0.06,-0.02],InsP(-1)],
    [S(0.2,-0.55,-0.1),[-0.06,0.1,-0.02],[-0.06,0.3,0.25],ACC(-1)],[S(0.45,-0.75,-0.05),S(0.15,-0.2,-0.5),S(0.1,0,-0.45)]];
  // body position: from a leg on the -x side; gracile nucleus crosses to +x, spinocerebellar stays on -x
  var propB=[[S(1.0,-0.12,-0.6),S(0.92,-0.12,-0.8),S(0.8,0,-0.3),S(0.7,0.15,0.05),S(0.45,0.3,0.0),S(0.2,0.45,-0.1),VPL(1)],[VPL(1),[0.2,0.35,-0.1],S1leg(1)],[S1leg(1),[0.3,0.62,-0.32],SPL(1)],
    [S(1.0,-0.75,-0.4),S(0.78,-0.95,-0.7),S(0.65,-1.05,-0.95),[-0.2,-0.48,-0.5],[-0.32,-0.42,-0.66]]];
  // internal senses: vagus to the solitary nucleus on both sides, then parabrachial, hypothalamus, amygdala, thalamus, insula, cingulate
  var intB=[];
  bothSides(function(s){
    intB.push([S(0.75,s*1.0,0.1),S(0.77,s*0.7,-0.3),NTS(s)],[NTS(s),S(0.55,s*0.55,-0.55),PB(s)],[PB(s),S(0.1,s*0.3,0.25),HYP(s)],[PB(s),[s*0.2,-0.2,-0.05],AMY(s)],
      [PB(s),S(0.12,s*0.4,-0.2),[s*0.1,0.06,-0.06],[s*0.35,0.05,-0.03],InsP(s)],[InsP(s),[s*0.565,0.03,0.07],InsA(s)],[InsA(s),[s*0.3,0.25,0.35],ACC(s)]);
  });
  intB.push([S(1.0,0.2,0.0),S(0.8,0.4,-0.2),PB(1)],[S(1.0,-0.2,0.0),S(0.8,-0.4,-0.2),PB(-1)]);   // spinal routes from the organs join in
  intB.push([S(1.0,0,-0.6),S(0.92,0.08,-0.82),S(0.8,0,-0.3),S(0.6,-0.2,0.05),S(0.35,-0.35,0.0),S(0.15,-0.45,-0.1),VPL(-1),[-0.36,0.06,-0.06],InsP(-1)]);   // midline dorsal column route for pelvic and abdominal organ pain
  [['se_touch',touchB],['se_temp',tempB],['se_pain',painB],['se_proprio',propB],['se_intero',intB]].forEach(function(e: any){ e[1].forEach(function(p){ path(e[0],p,'head',0.008); }); });
  // internal senses arrive from the neck: the vagus nerve (heart, lungs, gut) and the glossopharyngeal nerve from the carotid sinus
  bothSides(function(s){
    organ('se_intero',sph(0.022,16,12),mat('#c5e04a',{emissive:'#c5e04a',emissiveIntensity:0.5}),[s*0.2,-1.3,0.14]);
    path('se_intero',[[s*0.22,-1.72,0.02],[s*0.22,-1.4,0.03],[s*0.23,-1.05,-0.05],[s*0.24,-0.86,-0.14],S(0.75,s*1.0,0.1)],'head',0.008);
    path('se_intero',[[s*0.2,-1.3,0.14],[s*0.21,-1.15,0.08],[s*0.23,-0.95,-0.04],[s*0.24,-0.83,-0.13],S(0.74,s*1.0,0.06)],'head',0.006);
    var gm=mat('#eef7c4',{roughness:0.4});
    organ('se_intero',sph(1,16,12),gm,[s*0.23,-1.05,-0.05],[0.022,0.035,0.022]);   // nodose (inferior vagal) ganglion
    organ('se_intero',sph(1,16,12),gm,[s*0.23,-0.95,-0.04],[0.016,0.022,0.016]);   // petrosal (inferior glossopharyngeal) ganglion
  });
  // sensors inside the brain: circumventricular organs sample the blood directly (no blood-brain barrier)
  var OVLT=[0,-0.17,0.27], SFO=[0,0.18,0.06], MNPO=[0,-0.08,0.24], ARC=[0,-0.11,0.19], AP=S(0.82,0,-0.95), PAG=S(0.1,0,-0.45), PMC=S(0.42,0.25,-0.75);
  var cvo=mat('#c5e04a',{emissive:'#c5e04a',emissiveIntensity:0.6});
  [OVLT,SFO,ARC,AP].forEach(function(q){ organ('se_intero',sph(0.018,14,10),cvo,q); });
  path('se_intero',[OVLT,MNPO,HYP(1)],'head',0.005); path('se_intero',[MNPO,HYP(-1)],'head',0.005);
  path('se_intero',[SFO,[0,0.06,0.17],MNPO],'head',0.005);
  path('se_intero',[ARC,[0.04,-0.08,0.2],HYP(1)],'head',0.005);
  path('se_intero',[AP,S(0.81,0.2,-0.8),NTS(1)],'head',0.005); path('se_intero',[AP,S(0.81,-0.2,-0.8),NTS(-1)],'head',0.005);
  // bladder signals reach the periaqueductal gray and the pontine micturition center
  path('se_intero',[S(0.8,0.4,-0.2),S(0.4,0.2,-0.45),PAG],'head',0.006); path('se_intero',[PAG,S(0.3,0.15,-0.65),PMC],'head',0.006);
  stations('se_touch','head',[['From the spinal cord (dorsal column)',S(1.0,0.25,-0.55)],['Cuneate nucleus',S(0.9,0.3,-0.72)],['Crosses over (medial lemniscus)',S(0.8,0,-0.3)],['Thalamus (VPL)',VPL(-1)],['Touch cortex: hand area',S1hand(-1)]]);
  stations('se_temp','head',[['From the spinal cord (already crossed)',S(1.0,0.6,0.1)],['Parabrachial nucleus',PB(1)],['Hypothalamus',HYP(1)],['Thalamus',VPL(1)],['Posterior insula',InsP(1)],['Touch cortex',S1hand(1)]]);
  stations('se_pain','head',[['From the spinal cord (already crossed)',S(1.0,-0.6,0.1)],['Periaqueductal gray',S(0.1,0,-0.45)],['Thalamus',VPL(-1)],['Touch cortex: leg area',S1leg(-1)],['Insula',InsP(-1)],['Anterior cingulate cortex',ACC(-1)]]);
  stations('se_proprio','head',[['Gracile nucleus',S(0.92,-0.12,-0.8)],['Crosses over',S(0.8,0,-0.3)],['Thalamus',VPL(1)],['Touch cortex: leg area',S1leg(1)],['Parietal cortex',SPL(1)],['To the cerebellum (same side)',[-0.32,-0.42,-0.66]]]);
  stations('se_intero','head',[['Vagus nerve (from the heart, lungs and gut)',[0.22,-1.45,0.03]],['Carotid sinus (blood pressure)',[0.2,-1.3,0.14]],['Nucleus of the solitary tract',NTS(1)],['Parabrachial nucleus',PB(1)],['Hypothalamus',HYP(1)],['Amygdala',AMY(1)],['Posterior insula',InsP(1)],['Anterior insula',InsA(1)],['Anterior cingulate cortex',ACC(1)],['Nodose ganglion (vagus)',[0.23,-1.05,-0.05]],['Petrosal ganglion (IX)',[0.23,-0.95,-0.04]],['OVLT: blood salt, thirst',OVLT],['Subfornical organ: thirst hormone',SFO],['Arcuate nucleus: hunger hormones',ARC],['Area postrema: toxins, nausea',AP],['Periaqueductal gray',PAG],['Pontine micturition center',PMC],['Dorsal column route (organ pain)',S(0.92,0.08,-0.82)],['Into the medulla',S(0.75,1.0,0.1)]]);

  /* ---- body view: receptors and the full route up the spinal cord into the brain */
  function cz(y){ return y>=0.6?cordZ(y):-0.12; }
  function up(x,y0,y1,dz){ var o=[]; for(var y=y0;y<=y1+1e-6;y+=0.08) o.push([x,y,cz(y)+dz]); if(o[o.length-1][1]<y1) o.push([x,y1,cz(y1)+dz]); return o; }
  function marker(id,p,r?,c?){ var m=new THREE.Mesh(sph(r||0.022,16,12),new THREE.MeshStandardMaterial({color:c||R[id].color,emissive:c||R[id].color,emissiveIntensity:0.5,roughness:0.4})); m.position.set(p[0],p[1],p[2]); return reg(id,m,'body','marker'); }
  function brainEnd(id,list){ list.forEach(function(p){ path(id,p.map(B2),'body',0.0035); }); }
  // touch: fingertip, median nerve, C7 root, dorsal column (same side), then into the brain
  var tip=[0.682,-0.355,0.065];
  marker('se_touch',tip);
  path('se_touch',[tip,[0.68,-0.3,0.065],[0.67,-0.2,0.08],[0.645,0.03,0.06],[0.6,0.32,0.05],[0.545,0.64,0.045],[0.47,0.97,0.04],[0.38,1.24,0.01],[0.22,1.33,-0.02],[0.085,1.39,-0.065],[0.045,1.402,-0.085],[0.012,1.41,-0.1]],'body');
  path('se_touch',[[0.012,1.41,-0.1]].concat(up(0.007,1.45,1.6,-0.013)).concat([[0.006,1.63,-0.058]]),'body');
  brainEnd('se_touch',touchB);
  stations('se_touch','body',[['Touch receptors in the fingertip',tip],['Median nerve',[0.6,0.32,0.05]],['Dorsal root ganglion',[0.045,1.402,-0.085]],['Dorsal column (same side)',[0.007,1.52,-0.1]],['Brain: crosses over, then thalamus and cortex',B2(VPL(-1))]]);
  // temperature: back of the hand on the -x side, radial nerve, C6 root, crosses in the cord
  var hb=[-0.69,-0.2,0.11];
  marker('se_temp',hb);
  path('se_temp',[hb,[-0.7,-0.15,0.06],[-0.69,-0.1,0],[-0.675,0.04,0.02],[-0.625,0.33,0],[-0.585,0.66,0.02],[-0.55,0.84,-0.045],[-0.48,1.03,-0.06],[-0.39,1.23,-0.02],[-0.22,1.33,-0.02],[-0.085,1.43,-0.06],[-0.045,1.438,-0.078],[-0.01,1.442,-0.09]],'body');
  path('se_temp',[[-0.01,1.442,-0.09],[0,1.448,-0.08],[0.011,1.46,-0.07]].concat(up(0.011,1.52,1.6,0.006)).concat([[0.012,1.63,-0.04]]),'body');
  brainEnd('se_temp',tempB);
  stations('se_temp','body',[['Temperature endings in the skin',hb],['Radial nerve',[-0.625,0.33,0]],['Dorsal root ganglion',[-0.045,1.438,-0.078]],['Crosses in the spinal cord',[0,1.448,-0.08]],['Spinothalamic tract',[0.011,1.55,-0.06]],['Brain: thalamus, insula, hypothalamus',B2(VPL(1))]]);
  // pain: sole of the foot on the +x side, tibial and sciatic nerves, S1 root, crosses in the cord
  var sole=[0.21,-1.99,0.15];
  marker('se_pain',sole);
  path('se_pain',[sole,[0.19,-1.96,0.05],[0.19,-1.82,-0.03],[0.205,-1.4,-0.045],[0.2,-1.05,-0.055],[0.2,-0.86,-0.05],[0.19,-0.6,-0.065],[0.18,-0.25,-0.09],[0.12,-0.03,-0.13],[0.06,0.12,-0.13],
    [0.02,0.24,-0.12],[0.015,0.35,-0.12],[0.012,0.5,-0.12],[0.008,0.62,-0.122]],'body');
  path('se_pain',[[0.008,0.62,-0.122],[0,0.64,-0.115],[-0.01,0.66,-0.108]].concat(up(-0.011,0.72,1.6,0.006)).concat([[-0.012,1.63,-0.04]]),'body');
  brainEnd('se_pain',painB);
  stations('se_pain','body',[['Nociceptors in the sole',sole],['Tibial and sciatic nerves',[0.19,-0.6,-0.065]],['Root in the cauda equina',[0.015,0.35,-0.12]],['Crosses in the spinal cord',[0,0.64,-0.115]],['Spinothalamic tract',[-0.011,1.0,-0.14]],['Brain: thalamus, cortex, insula, cingulate',B2(VPL(-1))]]);
  // body position: thigh muscle on the -x side, femoral nerve, L3 root; dorsal column and spinocerebellar tract
  var thigh=[-0.2,-0.5,0.1];
  marker('se_proprio',thigh);
  path('se_proprio',[thigh,[-0.17,-0.45,0.07],[-0.15,-0.12,0.08],[-0.1,0.06,0],[-0.05,0.25,-0.09],[-0.07,0.42,-0.11],[-0.03,0.47,-0.12],[-0.015,0.55,-0.12],[-0.012,0.68,-0.13]],'body');
  // from the ankle and foot: tibial and sciatic nerves up the whole leg, S1 root through the cauda equina
  var foot=[-0.2,-1.94,0.12], calf=[-0.205,-1.3,-0.06];
  marker('se_proprio',foot); marker('se_proprio',calf,0.018);
  path('se_proprio',[foot,[-0.19,-1.86,0.0],[-0.19,-1.75,-0.035],calf,[-0.2,-1.05,-0.055],[-0.2,-0.86,-0.05],[-0.19,-0.6,-0.065],[-0.18,-0.25,-0.09],[-0.12,-0.03,-0.13],[-0.06,0.12,-0.13],
    [-0.02,0.24,-0.12],[-0.016,0.36,-0.12],[-0.014,0.5,-0.12],[-0.012,0.68,-0.13]],'body');
  path('se_proprio',[[-0.012,0.68,-0.13]].concat(up(-0.006,0.72,1.6,-0.013)).concat([[-0.005,1.63,-0.058]]),'body');
  path('se_proprio',[[-0.012,0.68,-0.13],[-0.012,0.8,-0.14]].concat(up(-0.018,0.88,1.6,-0.004)).concat([[-0.018,1.63,-0.05]]),'body');
  brainEnd('se_proprio',propB);
  stations('se_proprio','body',[['Joint and muscle sensors in the ankle and foot',foot],['Muscle spindles in the calf',calf],['Tibial and sciatic nerves',[-0.19,-0.6,-0.065]],['Muscle spindles in the thigh',thigh],['Femoral nerve',[-0.15,-0.12,0.08]],['Dorsal root ganglion',[-0.03,0.47,-0.12]],['Dorsal column and spinocerebellar tract',[-0.012,1.0,-0.15]],['Brain: cerebellum, thalamus, cortex',B2([-0.32,-0.42,-0.66])]]);
  // internal senses: sensors in organs and blood vessels throughout the trunk.
  // Vagus nerves (heart, aortic arch, lungs, stomach, liver, intestines), glossopharyngeal nerves (carotid sinus),
  // spinal visceral nerves (heart, kidneys) into the thoracic and lumbar cord, sacral nerves (bladder).
  var IC='#c5e04a';
  function viscus(p,sc,op?){ return organ('se_intero',sph(1,24,16),mat(IC,{transparent:true,opacity:op||0.35,depthWrite:false}),p,sc,'body'); }
  var HEART=[0.03,1.07,0.07], AORTA=[0.03,1.25,0.045], STOM=[0.12,0.66,0.12], LIVER=[-0.11,0.8,0.09], GUT=[0,0.36,0.11], BLAD=[0,0.03,0.12];
  viscus(HEART,[0.06,0.07,0.05],0.45); viscus(STOM,[0.09,0.07,0.05]); viscus(LIVER,[0.13,0.07,0.07]); viscus(GUT,[0.16,0.12,0.05],0.25); viscus(BLAD,[0.06,0.05,0.05],0.45);
  [1,-1].forEach(function(s){ viscus([s*0.17,1.13,0.0],[0.1,0.17,0.08],0.18); viscus([s*0.11,0.6,-0.085],[0.035,0.055,0.03],0.5); });   // lungs, kidneys
  [HEART,AORTA,STOM,LIVER,GUT,BLAD,[0.17,1.15,0.04],[-0.17,1.15,0.04],[0.11,0.6,-0.06],[-0.11,0.6,-0.06],[0.07,1.55,0.06],[-0.07,1.55,0.06]].forEach(function(q){ marker('se_intero',q,0.016); });
  [1,-1].forEach(function(s){
    // vagus trunk: from the intestines up through the abdomen, chest and neck to the solitary nucleus
    var top=B2(S(0.75,s*1.0,0.1));
    path('se_intero',[[s*0.03,0.4,0.11],[s*0.06,0.45,0.09],[s*0.08,0.65,0.08],[s*0.06,0.85,0.06],[s*0.05,1.05,0.06],[s*0.06,1.2,0.05],[s*0.07,1.38,0.03],[s*0.07,1.5,0.02],[s*0.06,1.62,0],top],'body');
    path('se_intero',[[s*0.17,1.15,0.04],[s*0.12,1.17,0.05],[s*0.065,1.19,0.05]],'body',0.006);           // lung stretch sensors
    path('se_intero',[[s*0.07,1.55,0.06],[s*0.055,1.61,0.03],[s*0.035,1.66,0.0],B2(S(0.74,s*1.0,0.06))],'body',0.006);   // carotid sinus, glossopharyngeal nerve
  });
  path('se_intero',[HEART,[0.045,1.09,0.065],[0.05,1.1,0.06]],'body',0.006);                     // heart, left vagus
  path('se_intero',[[0.0,1.07,0.075],[-0.04,1.09,0.065],[-0.05,1.1,0.06]],'body',0.006);          // heart, right vagus
  path('se_intero',[AORTA,[0.05,1.26,0.05],[0.065,1.28,0.045]],'body',0.006);                    // aortic arch baroreceptors
  path('se_intero',[STOM,[0.1,0.66,0.1],[0.08,0.65,0.08]],'body',0.006);                         // stomach
  path('se_intero',[LIVER,[-0.08,0.78,0.08],[-0.065,0.72,0.075]],'body',0.006);                  // liver
  // spinal visceral nerves: heart (upper thoracic) and kidneys (lower thoracic), then cross and rise
  path('se_intero',[[0.04,1.06,0.05],[0.045,1.1,0.0],[0.045,1.2,cordZ(1.2)+0.05],[0.04,1.26,cordZ(1.26)+0.02],[0.012,1.27,cordZ(1.27)-0.01],[0,1.28,cordZ(1.28)],[-0.01,1.3,cordZ(1.3)+0.004]].concat(up(-0.011,1.38,1.6,0.006)).concat([B2(S(1.0,-0.2,0.0))]),'body',0.006);
  path('se_intero',[[0.11,0.6,-0.06],[0.07,0.64,-0.1],[0.035,0.72,-0.125],[0.012,0.78,cz(0.78)-0.005],[0,0.8,cz(0.8)],[-0.009,0.82,cz(0.82)+0.004],[-0.011,0.88,cz(0.88)+0.006],[-0.011,1.38,cz(1.38)+0.006]],'body',0.006);
  path('se_intero',[[-0.11,0.6,-0.06],[-0.07,0.64,-0.1],[-0.035,0.72,-0.125],[-0.012,0.78,cz(0.78)-0.005],[-0.011,0.88,cz(0.88)+0.006]],'body',0.006);
  // bladder: sacral nerves into the cord, rising on both sides
  path('se_intero',[BLAD,[0.03,0.06,0.03],[0.05,0.12,-0.08],[0.02,0.2,-0.12],[0.012,0.4,-0.12],[0.006,0.6,-0.12]].concat(up(0.004,0.68,1.6,0.004)).concat([B2(S(1.0,0.2,0.0))]),'body');
  // more internal sensors: esophagus, airways, heart atria, diaphragm, pancreas, colon, rectum
  var tube=function(pts,r){ return organ('se_intero',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V),false,'centripetal'),40,r,10,false),mat(IC,{transparent:true,opacity:0.3,depthWrite:false}),null,null,'body'); };
  tube([[0,1.58,0.0],[0,1.4,0.03],[0.005,1.2,0.0],[0.015,1.0,-0.02],[0.04,0.85,0.02],[0.08,0.74,0.08]],0.016);      // esophagus
  tube([[0,1.6,0.075],[0,1.45,0.068],[0,1.3,0.06]],0.013); tube([[0,1.3,0.06],[0.06,1.25,0.05],[0.12,1.19,0.04]],0.01); tube([[0,1.3,0.06],[-0.06,1.25,0.05],[-0.12,1.19,0.04]],0.01);   // trachea and bronchi
  var dia=viscus([0,0.92,0.0],[0.3,0.05,0.2],0.15);                                                                                     // diaphragm
  var pan=viscus([0.03,0.7,0.0],[0.11,0.022,0.03],0.45);                                                                               // pancreas
  viscus([0,0.09,-0.07],[0.03,0.05,0.03],0.45);                                                                                         // rectum
  var ESO=[0.01,1.1,-0.01], AIR=[0,1.45,0.068], ATR=[0.03,1.12,0.06], DIA=[0.14,0.9,0.07], PAN=[0.04,0.7,-0.02], COL=[0.21,0.35,0.07], REC=[0,0.09,-0.05];
  [ESO,AIR,ATR,DIA,PAN,COL,REC].forEach(function(q){ marker('se_intero',q,0.014); });
  path('se_intero',[ESO,[-0.03,1.1,0.03],[-0.052,1.1,0.058]],'body',0.005);                                       // esophagus to the vagus
  path('se_intero',[AIR,[0.04,1.46,0.04],[0.07,1.47,0.022]],'body',0.005);                                         // airway receptors to the vagus
  path('se_intero',[ATR,[0.045,1.12,0.058],[0.054,1.12,0.056]],'body',0.005);                                      // atria: blood volume
  path('se_intero',[DIA,[0.13,1.0,0.08],[0.11,1.25,0.06],[0.08,1.42,0],[0.04,1.52,-0.07],[0.015,1.53,cordZ(1.53)-0.005],[0.004,1.535,cordZ(1.535)+0.004]],'body',0.005);   // phrenic nerve to C3-C5
  path('se_intero',[PAN,[0.045,0.8,-0.06],[0.045,0.95,cordZ(0.95)+0.05],[0.04,1.05,cordZ(1.05)+0.03],[0.012,1.06,cordZ(1.06)-0.005],[0,1.07,cordZ(1.07)],[-0.011,1.09,cordZ(1.09)+0.006]],'body',0.005);   // pancreas, spinal
  path('se_intero',[COL,[0.12,0.5,-0.06],[0.06,0.62,-0.1],[0.035,0.72,-0.125]],'body',0.005);                     // descending colon, lumbar
  path('se_intero',[REC,[0.03,0.12,-0.1],[0.02,0.2,-0.12]],'body',0.005);                                           // rectum, sacral
  // muscle (and skin) interoceptors in the limbs: lamina I, then the crossed spinothalamic route to the insula
  var ARM=[0.6,0.32,0.05], ARM2=[-0.625,0.33,0], CALF=[0.2,-1.15,-0.057], CALF2=[-0.2,-1.15,-0.057];
  var HAND=[0.665,-0.215,0.12], HAND2=[-0.672,-0.27,0.04], FOOT=[0.215,-1.93,0.2], FOOT2=[-0.215,-1.93,0.2];   // skin and small muscles of the hands and feet
  [ARM,ARM2,CALF,CALF2,HAND,HAND2,FOOT,FOOT2].forEach(function(q){ marker('se_intero',q,0.016); });
  path('se_intero',[HAND,[0.668,-0.16,0.11],[0.665,-0.1,0.08],[0.645,0.03,0.06],ARM,[0.545,0.64,0.045],[0.47,0.97,0.04],[0.38,1.24,0.01],[0.22,1.33,-0.02],[0.085,1.39,-0.065],[0.045,1.402,-0.085],[0.012,1.41,-0.095],[0,1.415,cordZ(1.415)],[-0.011,1.42,cordZ(1.42)+0.006]],'body',0.005);
  path('se_intero',[HAND2,[-0.69,-0.18,0.03],[-0.69,-0.1,0],[-0.675,0.04,0.02],ARM2,[-0.585,0.66,0.02],[-0.55,0.84,-0.045],[-0.48,1.03,-0.06],[-0.39,1.23,-0.02],[-0.22,1.33,-0.02],[-0.085,1.43,-0.06],[-0.045,1.438,-0.078],[-0.01,1.442,-0.09],[0,1.448,cordZ(1.448)],[0.004,1.455,cordZ(1.455)+0.004]],'body',0.005);
  [1,-1].forEach(function(s){ var c=s>0?CALF:CALF2, f=s>0?FOOT:FOOT2;
    path('se_intero',[f,[s*0.2,-1.94,0.09],[s*0.19,-1.86,0.0],[s*0.19,-1.75,-0.035],c,[s*0.2,-1.05,-0.055],[s*0.2,-0.86,-0.05],[s*0.19,-0.6,-0.065],[s*0.18,-0.25,-0.09],[s*0.12,-0.03,-0.13],[s*0.06,0.12,-0.13],[s*0.02,0.24,-0.12],[s*0.015,0.4,-0.12],[s*0.008,0.62,-0.122],[0,0.64,-0.118]]
      .concat(s>0?[[-0.01,0.66,cz(0.66)+0.005]].concat(up(-0.011,0.72,0.88,0.006)):[[0.004,0.68,cz(0.68)+0.004]]),'body',0.005); });
  // sensory ganglia: nodose (vagus), petrosal (IX), and dorsal root ganglia of the spinal visceral fibers
  var gmb=mat('#eef7c4',{roughness:0.4}), GN=[0.06,1.62,0];
  [[0.06,1.62,0],[-0.06,1.62,0],[0.035,1.66,0.0],[-0.035,1.66,0.0],[0.04,1.26,cordZ(1.26)+0.02],[0.04,1.05,cordZ(1.05)+0.03],[0.035,0.72,-0.125],[-0.035,0.72,-0.125]].forEach(function(q,k){
    organ('se_intero',sph(k<2?0.013:0.009,12,8),gmb,q,null,'body'); });
  // pelvic and abdominal organ pain also rises near the midline of the dorsal columns
  path('se_intero',[[0.006,0.6,-0.12],[0.001,0.64,cz(0.64)-0.012]].concat(up(0.0,0.72,1.6,-0.014)).concat([B2(S(1.0,0,-0.6))]),'body',0.005);
  brainEnd('se_intero',intB);
  stations('se_intero','body',[['Heart',HEART],['Lungs (stretch)',[0.17,1.15,0.04]],['Stomach',STOM],['Liver',LIVER],['Intestines',GUT],['Kidneys',[0.11,0.6,-0.06]],['Bladder',BLAD],
    ['Carotid sinus',[0.07,1.55,0.06]],['Aortic arch (blood pressure)',AORTA],['Vagus nerve',[0.06,0.85,0.06]],['Brainstem, hypothalamus, insula',B2(NTS(1))],
    ['Muscles: exercise and effort',ARM],['Muscles in the legs',CALF],['Hand (skin and muscles)',HAND],['Foot (skin and muscles)',FOOT2],
    ['Esophagus',ESO],['Airways (cough receptors)',AIR],['Heart atria (blood volume)',ATR],['Diaphragm',DIA],['Pancreas',PAN],['Colon',COL],['Rectum',REC],
    ['Spinal visceral nerves',[0.045,1.15,0.03]],['Phrenic nerve (C3\u2013C5)',[0.11,1.25,0.06]],['Lamina I and spinothalamic route',[-0.011,1.2,cordZ(1.2)+0.006]],
    ['Nodose ganglion',GN],['Dorsal root ganglion',[0.04,1.26,cordZ(1.26)+0.02]],['Dorsal column (midline)',[0,1.0,cz(1.0)-0.014]]]);

  // label anchors: sense organs in the head view, receptors in the body view; body senses show their brain end in the head view
  seAnch.head={se_vision:[0.4,-0.3,1.22],se_hearing:[0.99,-0.3,-0.06],se_balance:[0.62,-0.33,-0.15],se_smell:[0,-0.5,1.36],se_taste:[0,-0.85,1.12],
    se_touch:S1hand(-1),se_temp:InsP(1),se_pain:ACC(-1),se_proprio:[-0.32,-0.42,-0.66],se_intero:InsA(1)};
  seAnch.body={se_touch:tip,se_temp:hb,se_pain:sole,se_proprio:foot,se_intero:[0.11,0.72,0.14]};
  setSenseAnchors();
}
function setSenseAnchors(){
  SENSE_IDS.forEach(function(id){ var a=seAnch[seView][id]; if(a) anchors[id]={p:new THREE.Vector3(a[0],a[1],a[2]),n:null}; else delete anchors[id]; });
}
function sensePathOn(id){
  var sel=isSense(selected)?selected:null, home=SENSE[id].se;
  if(!sel) return home===seView;
  return sel==='se_all'?(seView==='head' || home==='body'):sel===id;
}
function applySenseVis(){
  if(!senseBuilt) return;
  var on=mode==='senses';
  senseHead.visible=on && seView==='head'; senseBody.visible=on && seView==='body';
  SENSE_IDS.forEach(function(id){ R[id].meshes.forEach(function(m){ var u=m.userData; m.visible=(u.kind==='path')?sensePathOn(id):true; }); });
}
function seLabelOK(id){ if(!senseBuilt || !anchors[id] || id==='se_all') return false; if(isSense(selected) && selected!=='se_all') return selected===id; return SENSE[id].se===seView || selected==='se_all'; }
function applySenseColors(){
  if(!senseBuilt) return;
  var sel=isSense(selected)?selected:null, hl={}, NEU=[0.86,0.88,0.92];
  (sel==='se_all'?SENSE_IDS:(sel?[sel]:[])).forEach(function(id){ var c=hexArr(R[id].color); (sel==='se_all'?SENSE[id].main:SENSE[id].areas).forEach(function(a){ if(!hl[a]) hl[a]=c; }); });
  var st=CORTEX_IDS.map(function(id){ return hl[id]?mix(NEU,hl[id],0.55):(sel?NEU:mix(NEU,hexArr(R[id].color),0.2)); });
  cortexMeshes.forEach(function(m){
    var col=m.geometry.attributes.color, fr=m.userData.faceReg, vr=m.userData.vReg, v2=m.userData.vReg2, vm=m.userData.vMix, fu=m.userData.fUni, a=col.array;
    for(var f=0;f<fr.length;f++){ if(fu[f]){ var cq=st[vr[f*3]], o=f*9; a[o]=a[o+3]=a[o+6]=cq[0]; a[o+1]=a[o+4]=a[o+7]=cq[1]; a[o+2]=a[o+5]=a[o+8]=cq[2]; } else for(var kq=0,o=f*9;kq<3;kq++,o+=3){ var cr=cCol(st,vr,v2,vm,f*3+kq); a[o]=cr[0]; a[o+1]=cr[1]; a[o+2]=cr[2]; } }
    col.needsUpdate=true;
  });
  BRAIN_IDS.forEach(function(id){
    var r=R[id]; if(r.kind==='cortex') return;
    var c=hl[id]?mix(NEU,hl[id],0.45):mix(NEU,hexArr(r.color),sel?0.1:0.3), k=hl[id]?0.15:0, seen=[];
    r.meshes.forEach(function(m){ if(m.userData.keep || seen.indexOf(m.material)>=0) return; seen.push(m.material); m.material.color.setRGB(c[0],c[1],c[2]); m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k);
      m.material.userData.seOp=hl[id]?0.85:(sel?0.12:0.3); });   // deep parts not used by this sense fade away
    if(id==='cerebellum') r.meshes.forEach(function(m){ if(!m.material.transparent){ m.material.transparent=true; m.material.depthWrite=false; m.material.needsUpdate=true; } m.material.opacity=hl[id]?0.7:0.3; });
  });
  NERVE_IDS.forEach(function(id){ R[id].meshes.forEach(function(m){ m.material.color.setRGB(0.8,0.82,0.87); m.material.emissive.setRGB(0,0,0); }); });
  SENSE_IDS.forEach(function(id){
    var lit=!sel || sel==='se_all' || sel===id, hov=hovered===id;
    R[id].meshes.forEach(function(m){
      var u=m.userData, c=lit?u.base:mix(u.base,[0.6,0.62,0.68],0.7);
      if(hov) c=mix(c,[1,1,1],0.25);
      m.material.color.setRGB(c[0],c[1],c[2]);
      if(u.kind==='path'){ var k=(sel===id||hov)?0.75:0.45; m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k); }
      else if(u.kind==='marker'){ var km=lit?0.5:0.1; m.material.emissive.setRGB(c[0]*km,c[1]*km,c[2]*km); }
    });
  });
}
// fade the body model so pathways inside the cord and brain show through
function setNerveFade(on){
  if(!fadeMats){ fadeMats=[];
    nerveGroup.traverse(function(o){ if(!o.isMesh || !o.material || o.material.userData.layer) return; var rid=o.userData.region; if(!rid || isSense(rid) || MEN_N[rid]) return; if(fadeMats.indexOf(o.material)<0) fadeMats.push(o.material); }); }
  fadeMats.forEach(function(m){
    if(on){ if(!m.userData.f0) m.userData.f0={t:m.transparent,o:m.opacity,d:m.depthWrite}; m.transparent=true; m.opacity=0.3; m.depthWrite=false; }
    else if(m.userData.f0){ m.transparent=m.userData.f0.t; m.opacity=m.userData.f0.o; m.depthWrite=m.userData.f0.d; }
    m.needsUpdate=true;
  });
}
function setSeView(v,keep?){
  if(v===seView) return;
  seView=v;
  $('#seHead').classList.toggle('on',v==='head'); $('#seBody').classList.toggle('on',v==='body');
  $('#seHead').setAttribute('aria-selected',v==='head'?'true':'false'); $('#seBody').setAttribute('aria-selected',v==='body'?'true':'false');
  if(mode==='senses') setNerveFade(v==='body');
  setSenseAnchors();
  if(!keep && isSense(selected) && v==='body' && SENSE[selected].se==='head'){ selected=null; panel.classList.remove('open'); app.classList.remove('panel-open'); }
  setHover(null); applyVisibility(); refreshUI(); layout();
  if(keep) return;
  if(isSense(selected)){ fillPanel(R[selected]); focusOn(R[selected]); } else resetView();
}
function senseFocus(r){
  var b=seView==='body', v=(b?r.bview:r.view)||{az:50,el:12}, at=b?(r.bat||[0,0,0]):(r.at||[SENSE_C.x,SENSE_C.y,SENSE_C.z]);
  // phones: the bottom sheet leaves only a strip above it, so center on where the sense is felt
  if(b && !sideLayout() && seAnch.body[r.id]) at=seAnch.body[r.id];
  tgt.az=tgt.az+wrap(v.az*Math.PI/180-tgt.az); tgt.el=v.el*Math.PI/180; tgt.zoom=(b?r.bzoom:r.zoom)||1; CENTER_T.set(at[0],at[1],at[2]);
}
function enterSenses(){
  buildSenses(); seXrayBefore=xray; setXray(true);
  if(seView==='body') setNerveFade(true);
  setSenseAnchors();
}
function leaveSenses(){ setXray(seXrayBefore); setNerveFade(false); R.cerebellum.meshes.forEach(function(m){ m.material.transparent=false; m.material.depthWrite=true; m.material.opacity=1; m.material.needsUpdate=true; }); }
function updateStations(taken){
  if(!stnEls.length) return;
  var on=mode==='senses' && showLabels && isSense(selected) && selected!=='se_all';
  stnEls.forEach(function(st){
    if(!on || st.id!==selected || st.view!==seView){ setLbl(st.el,false); return; }
    tmpV.copy(st.p).project(camera); if(tmpV.z>1){ setLbl(st.el,false); return; }
    var y=(-tmpV.y*0.5+0.5)*H, w=(st.el._w||(st.el._w=st.el.offsetWidth||100))+6, x=lblX(st.el,(tmpV.x*0.5+0.5)*W,y);
    if(y<labTop || y>labBot){ setLbl(st.el,false); return; }
    for(var i=0;i<taken.length;i++){ var t=taken[i]; if(Math.abs(x-t.x)<(w+t.w)/2 && Math.abs(y-t.y)<22){ setLbl(st.el,false); return; } }
    taken.push({x:x,y:y,w:w}); setLbl(st.el,true,x,y);
  });
}
function senseList(title,items,ordered?){
  var tree=$('#pTree'); tree.appendChild(el('h3',null,title));
  var l=el(ordered?'ol':'ul',ordered?'steps':null); items.forEach(function(t){ l.appendChild(el('li',null,t)); }); tree.appendChild(l);
}
function fillSense(r){
  var d=SENSE[r.id], tree=$('#pTree');
  tree.hidden=false;
  if(r.id==='se_all'){
    tree.appendChild(el('h3',null,'How many senses?')); tree.appendChild(el('p','dmg',d.count));
    senseList('From signal to perception',d.steps,true);
    senseList('How the brain makes sense of it',d.proc);
    senseList('How the senses shape the brain',d.impact);
    tree.appendChild(el('h3',null,'Explore each sense'));
    var kd=el('div','kids');
    SENSE_IDS.forEach(function(id){ var b=el('button','chip'); b.style.setProperty('--c',R[id].color); b.innerHTML='<i class="dot"></i>'; b.appendChild(document.createTextNode(R[id].short)); b.addEventListener('click',function(){ select(id); }); kd.appendChild(b); });
    tree.appendChild(kd);
    var vs=el('div','verse','“The hearing ear, and the seeing eye, the LORD hath made even both of them.”'); vs.appendChild(el('small',null,'Proverbs 20:12 (KJV)')); tree.appendChild(vs);
    return;
  }
  senseList('The sense organ and its receptors',d.receptors);
  senseList('How it reaches the brain',d.steps,true);
  senseList('How the brain makes sense of it',d.proc);
  senseList('How it shapes the brain',d.impact);
  if(d.se==='body'){
    var other=seView==='body'?'head':'body', jb=el('button','dd-clear',other==='head'?'Zoom in on the brain end of this pathway':'Show the whole route through the body');
    jb.addEventListener('click',function(){ setSeView(other,true); fillPanel(R[r.id]); focusOn(R[r.id]); updateViewTargets(); }); tree.appendChild(jb);
  }
}
$('#seHead').addEventListener('click',function(){ setSeView('head'); });
$('#seBody').addEventListener('click',function(){ setSeView('body'); });

/* ------------------------------------------------------------ thinking organs of the mind */
var TH={
 th_cerebrum:{stats:[['85%','of the brain’s weight'],['16 billion','nerve cells in its cortex'],['2–4 mm','thick cortex']],
  how:['The cortex is a thin sheet of gray matter (nerve cell bodies) folded into ridges (gyri) and grooves (sulci), which fits a large surface into the skull.',
   'Primary areas receive the senses or send movement commands. Association areas, the largest part of the cortex, combine this information to recognize, understand, decide and plan.',
   'Under the cortex, white-matter cables connect areas within a hemisphere, link the two hemispheres, and carry signals to and from the rest of the body.',
   'Deep nuclei such as the basal ganglia, together with the thalamus, form loops with the cortex that select actions and pass information along.'],
  deep:['No single area does “thinking.” Even a simple task, like naming a picture, uses vision, memory, language and movement areas working together as a network.',
   'Signals usually flow both ways. Higher areas send predictions down to sensory areas, which helps you recognize things quickly and fill in missing details.',
   'The cerebrum keeps changing with experience. Practicing a skill strengthens the connections it uses, a property called plasticity.',
   'Language is controlled mainly by the left hemisphere in about 95 percent of right-handed people and about 70 percent of left-handed people.'],
  rel:['th_neocortex','th_cerebellum']},
 th_hemispheres:{how:['A deep groove, the longitudinal fissure, separates the hemispheres. The corpus callosum bridges them at the bottom of the groove.',
   'Movement and touch pathways cross the midline, so the left hemisphere controls and feels the right side of the body, and the right hemisphere the left side.',
   'Vision is split too: each hemisphere sees the opposite half of the visual field from both eyes.',
   'Some abilities lean to one side (lateralization). The two hemispheres constantly share what they do through about 200 million fibers.'],
  deep:['Handedness is linked to, but does not decide, which side handles language.',
   'The right hemisphere helps with the emotional tone of speech, humor and seeing the overall picture, while the left handles words and grammar.',
   'In young children, if one hemisphere is badly damaged, the other can often take over many of its abilities.'],
  rel:['th_commissural','th_projection']},






 th_association:{how:['Association fibers are axons wrapped in myelin, bundled into named tracts called fasciculi.',
   'The arcuate fasciculus curves around the side groove, linking Wernicke’s area with Broca’s area.',
   'The superior longitudinal fasciculus links the parietal and frontal lobes. The uncinate fasciculus hooks from the front of the temporal lobe to the lower frontal lobe.',
   'The cingulum runs inside the cingulate gyrus, and the inferior longitudinal and inferior fronto-occipital fasciculi run front to back through the lower brain.',
   'Short U-shaped fibers also link neighboring gyri just under the cortex.'],
  deep:['Doctors can map these tracts in living people with diffusion MRI, which tracks how water moves along the fibers.',
   'White-matter tracts keep maturing through childhood and adolescence as more myelin is added.'],
  rel:['th_commissural','th_projection']},
 th_commissural:{how:['The corpus callosum is a thick arch of fibers under the longitudinal fissure. Its front part (genu) links the frontal lobes, and its back part (splenium) links the occipital lobes.',
   'The anterior commissure, a small bundle in front of the third ventricle, links parts of the temporal lobes.',
   'Most fibers connect matching areas on the two sides, so both hemispheres stay coordinated.'],
  deep:['Some people are born without a corpus callosum (agenesis of the corpus callosum). Many manage everyday life well, because other pathways help the hemispheres communicate.',
   'Because the language areas are usually on the left, information that reaches only the right hemisphere has to cross the corpus callosum before it can be put into words.'],
  rel:['th_hemispheres','th_association']},
 th_loop:{how:['The cortex, mainly the frontal and parietal lobes, sends fibers down through the internal capsule to the pons.',
   'In the pons, these fibers pass their signals to pontine nuclei.',
   'Fibers from the pontine nuclei cross the midline and enter the opposite half of the cerebellum through the middle cerebellar peduncle.',
   'The cerebellum compares the plan with signals about what the body is doing, then sends its output from the dentate nucleus through the superior cerebellar peduncle.',
   'This output crosses back in the midbrain to the thalamus, which relays it up to the motor and prefrontal cortex.'],
  deep:['The route crosses the midline twice, so each half of the cerebellum works with the opposite half of the cerebrum but controls the same side of the body.',
   'About 20 million fibers run from the cortex to the pons on each side, far more than the roughly 1 million in each corticospinal tract.',
   'Some cerebellar output also goes to the red nucleus in the midbrain, which helps adjust movement.',
   'Similar loops link the cerebellum with the prefrontal cortex, which helps explain its role in planning, language and attention.'],
  rel:['th_projection','th_cerebellum']},
 th_projection:{how:['Under the cortex, projection fibers spread out like the rays of a crown, called the corona radiata.',
   'They squeeze through the internal capsule, a narrow band between the thalamus and the basal ganglia.',
   'Below it, they gather into the cerebral peduncles of the midbrain and continue to the brainstem and spinal cord.',
   'Fibers travel both ways: down for commands, and up from the thalamus for sensations.'],
  deep:['Most movement fibers cross to the other side at the bottom of the brainstem, which is why each hemisphere controls the opposite side of the body.',
   'Within the internal capsule, the fibers for the face, arm and leg are arranged in an orderly sequence.'],
  rel:['th_association','th_commissural']},

 th_neocortex:{stats:[['6','layers of cells'],['~80%','of its neurons excite others'],['~90%','of the cerebral cortex']],
  how:['The six layers are numbered I to VI from the surface inward. Each layer has its own mix of cells and connections.',
   'Input from the thalamus arrives mainly in layer IV. Layers II and III connect with other areas of the cortex. Layers V and VI send output.',
   'Excitatory pyramidal and stellate cells use the chemical glutamate. Inhibitory interneurons use GABA to keep activity in check.',
   'Cells are wired into vertical columns, so cells above the same spot work on the same piece of information.'],
  deep:['The thickness of each layer differs between areas. Sensory areas have a thick layer IV, while the motor cortex has a very thin one and a thick layer V.',
   'In 1909, Korbinian Brodmann used these differences to divide the cortex into numbered areas, up to number 52. Doctors still use these numbers today.',
   'Before birth, the layers form from the inside out: newer nerve cells climb past older ones, guided by long support cells called radial glia.',
   'Learning changes the cortex physically: new dendritic spines appear and connections strengthen or weaken.'],
  rel:['th_cerebrum','th_cerebellum']},
 th_l1:{how:['Its main contents are the dendrite tufts of pyramidal cells and axons running parallel to the surface.','A few inhibitory interneurons here can switch whole groups of dendrites on or off.'],
  deep:['Feedback from higher areas and from certain parts of the thalamus arrives here, helping attention and context shape what the cell below responds to.'], with:['th_pyramidal']},
 th_l2:{how:['Small pyramidal cells here send axons to nearby areas and down to layer V.','Many short connections between neighbors let cells in this layer combine information across a small patch of cortex.'],
  deep:['Cells in layers II and III have some of the richest horizontal connections in the cortex, linking columns that handle related features.'], with:['th_pyramidal']},
 th_l3:{how:['Medium pyramidal cells collect input from layer IV and from other cortical areas.','Their axons travel through the white matter to other areas and, across the corpus callosum, to the other hemisphere.'],
  deep:['Layer III is especially thick in the prefrontal and association areas, which combine many kinds of information.'], with:['th_pyramidal','th_circuit']},
 th_l4:{how:['Fibers from the thalamus end mostly here.','Spiny stellate cells pass the signal up to layers II and III, starting the processing in the column.'],
  deep:['Because the motor cortex has almost no layer IV, it is called agranular cortex.'], with:['th_stellate','th_circuit']},
 th_l5:{how:['Large pyramidal cells collect input from layers II and III and from the thalamus.','Their axons leave the cortex for the basal ganglia, brainstem and spinal cord.'],
  deep:['Many layer V cells also send a branch to the thalamus, informing other cortical areas about the commands being sent.'], with:['th_pyramidal','th_circuit']},
 th_l6:{how:['Pyramidal cells here send axons back to the thalamus.','This feedback can sharpen or dampen the sensory signals the thalamus sends up.'],
  deep:['Layer VI also contains cells whose axons run sideways within the cortex, helping coordinate nearby columns.'], with:['th_pyramidal','th_circuit']},
 th_wm:{how:['Axons leave the cortex and enter the white matter on the way to their targets.','Oligodendrocytes wrap the axons in many layers of myelin, with small gaps (nodes) where the signal jumps from one to the next.'],
  deep:['Myelin keeps being added through the teens and twenties, which helps signals travel faster as the brain matures.'], with:['th_circuit']},
 th_pyramidal:{how:['The apical dendrite climbs to layer I. Basal dendrites spread around the cell body.','Thousands of tiny spines on the dendrites each receive a connection.','When enough excitation builds up, the cell fires a signal down its axon.'],
  deep:['Learning strengthens some spines and removes others. This is one of the physical bases of memory.','Different parts of the dendrite can do their own small calculations before the cell decides whether to fire.'], with:['th_circuit']},
 th_stellate:{how:['The cells receive thalamic fibers on their dendrites in layer IV.','Their axons stay within the column, mainly rising to layers II and III.'],
  deep:['In the touch cortex of rodents, layer IV cells form clusters called barrels, one for each whisker, a clear example of columns.'], with:['th_circuit']},
 th_inter:{how:['Interneurons are local cells: their axons stay within a small area of cortex.','Different types target different parts of pyramidal cells: the cell body, the axon start, or the dendrites.','Some interneurons inhibit other interneurons, which releases the brake on pyramidal cells.'],
  deep:['Excitation and inhibition are kept in careful balance. Even small shifts can change how the cortex behaves.'], with:['th_pyramidal']},
 th_column:{how:['A minicolumn is a thin vertical chain of neurons running through the layers.','Many minicolumns bundle into larger columns, roughly half a millimeter across.','In the visual cortex, neighboring columns respond to slightly different line angles or to one eye more than the other.'],
  deep:['Because the circuit repeats, scientists think the cortex may use the same basic calculation for vision, touch, hearing and thought.'], with:['th_pyramidal','th_stellate','th_inter']},
 th_circuit:{how:['A thalamic fiber delivers a sensory signal to layer IV.','Stellate cells pass it up to layers II and III.','Layers II and III share it with other areas and send it down to layer V.','Layer V sends commands out of the cortex. Layer VI sends feedback to the thalamus.'],
  deep:['The pulses in the model show this flow. Turn Signals off to pause them.','Real circuits are richer than this simple route, with many loops and shortcuts between layers.'], with:['th_pyramidal','th_stellate']},
 th_cerebellum:{stats:[['~80%','of the brain’s neurons'],['~10%','of the brain’s volume'],['3','pairs of peduncles']],
  how:['The cerebellum receives copies of the movement commands planned in the cerebral cortex.',
   'It also receives signals from the spinal cord and inner ear about where the body actually is and how it is moving.',
   'It compares the plan with what is happening and sends corrections through its deep nuclei to the thalamus and brainstem.',
   'When a movement misses, climbing fiber error signals adjust the circuit, so the next try is better.'],
  deep:['A deep groove, the primary fissure, divides the anterior lobe from the larger posterior lobe. The small flocculonodular lobe sits underneath.',
   'Functionally, the vermis and paravermis handle posture and limb movement, the lateral hemispheres handle planning and thinking, and the flocculonodular lobe handles balance.',
   'The cerebellum predicts the sensations your own movements will cause. This is one reason you cannot tickle yourself.',
   'The cerebellum also supports attention, language, working memory and emotion. Damage can cause cerebellar cognitive affective syndrome.'],
  rel:['th_cerebrum','th_neocortex']},
 th_cb_vermis:{how:['The vermis receives signals from the spinal cord about the trunk, and from the inner ear and eyes.','It sends output through the fastigial nucleus to the balance and posture centers of the brainstem.'],
  deep:['The back part of the vermis also helps control fast eye movements, making sure they land accurately.'], rel:['th_cb_para','th_cb_floc']},
 th_cb_para:{how:['The paravermis receives signals from the spinal cord about limb position, along with copies of motor commands.','It sends corrections through the interposed nuclei and red nucleus to the limbs.'],
  deep:['Together, the vermis and paravermis are called the spinocerebellum, because of their strong input from the spinal cord.'], rel:['th_cb_vermis','th_cb_lat']},
 th_cb_lat:{how:['The hemispheres receive input from wide areas of the cerebral cortex, relayed through the pons and the middle peduncle.','They send output through the dentate nucleus and thalamus back to the motor and prefrontal cortex, forming a loop.'],
  deep:['Because of these loops with the cerebral cortex, the lateral hemispheres are called the cerebrocerebellum.'], rel:['th_cb_nuclei','th_cb_ped']},
 th_cb_floc:{how:['It receives signals directly from the balance organs of the inner ear and from the vestibular nuclei.','Its Purkinje cells signal straight to the vestibular nuclei in the brainstem.'],
  deep:['It is called the vestibulocerebellum because of its close link with the vestibular (balance) system.'], rel:['th_cb_vermis']},
 th_cb_nuclei:{how:['Mossy and climbing fibers excite the deep nuclei directly.','Purkinje cells from the cortex above inhibit them, sculpting their output.','The nuclei send the final signals out through the peduncles.'],
  deep:['Because the cortex works by inhibiting the nuclei, a pause in Purkinje cell firing can release a precisely timed burst of output.'], with:['th_cb_ped'], rel:['th_cb_purkinje','th_cb_ped']},
 th_cb_ped:{how:['The middle peduncle carries signals from the pontine nuclei, which relay plans from the opposite cerebral cortex.','The inferior peduncle carries signals from the spinal cord, the inner ear and the opposite inferior olive.','The superior peduncle carries output from the deep nuclei. It crosses in the midbrain to the opposite red nucleus and thalamus.'],
  deep:['The pulses in the model show the direction of the signals: in through the middle and inferior peduncles, out through the superior peduncle.'], with:['th_cb_nuclei'], rel:['th_cb_nuclei','th_cb_mossy']},
 th_cb_folium:{how:['Mossy fibers excite granule cells in the granular layer.','Granule cell axons rise and form parallel fibers in the molecular layer, crossing the flat fans of many Purkinje cells.','Climbing fibers wind up the Purkinje cell dendrites.','Purkinje cells send the result down to the deep nuclei.'],
  deep:['Inhibitory interneurons, the stellate, basket and Golgi cells, shape the timing of this circuit.','Each Purkinje fan is flat and stands across the folium, while parallel fibers run along it, so each fiber passes through many fans like a wire through a row of fences.'],
  with:['th_cb_purkinje','th_cb_granule','th_cb_mossy','th_cb_climbing'], rel:['th_cb_purkinje','th_cb_granule','th_cb_mossy','th_cb_climbing']},
 th_cb_purkinje:{how:['Parallel fibers make weak connections all along the Purkinje cell’s fan.','The climbing fiber makes one very strong connection that causes a burst called a complex spike.','The Purkinje cell’s axon carries an inhibitory signal down to the deep nuclei.'],
  deep:['When a climbing fiber signal and parallel fiber signals arrive together, those parallel fiber connections weaken (long-term depression). This is thought to be a key way the cerebellum learns.'],
  with:['th_cb_climbing'], rel:['th_cb_climbing','th_cb_granule','th_cb_nuclei']},
 th_cb_granule:{how:['Each granule cell receives input from about four mossy fibers, in clusters called glomeruli.','Its axon rises to the molecular layer and splits into a parallel fiber several millimeters long.','Each parallel fiber contacts hundreds of Purkinje cells.'],
  deep:['Golgi cells inhibit granule cells, controlling how many are active at once and when.'], with:['th_cb_mossy','th_cb_purkinje'], rel:['th_cb_mossy','th_cb_purkinje']},
 th_cb_mossy:{how:['Mossy fibers enter through the middle and inferior peduncles.','In the granular layer, each ends in many swollen rosettes, each contacting dozens of granule cell dendrites.'],
  deep:['The same mossy fiber message is spread across many granule cells and recoded, which may help the cerebellum tell similar situations apart.'], with:['th_cb_granule'], rel:['th_cb_granule','th_cb_ped']},
 th_cb_climbing:{how:['Each climbing fiber comes from one cell in the inferior olive on the opposite side.','It enters through the inferior peduncle and winds around one Purkinje cell’s dendrites.','It fires only about once per second, but each signal has a strong effect.'],
  deep:['In infancy each Purkinje cell receives several climbing fibers. All but one are pruned away as the brain matures.'], with:['th_cb_purkinje'], rel:['th_cb_purkinje','th_cb_ped']}
};
var TH_VERSE={th_cerebrum:['“For the LORD giveth wisdom: out of his mouth cometh knowledge and understanding.”','Proverbs 2:6 (KJV)'],
 th_neocortex:['“Thy hands have made me and fashioned me: give me understanding, that I may learn thy commandments.”','Psalm 119:73 (KJV)'],
 th_cerebellum:['“The steps of a good man are ordered by the LORD: and he delighteth in his way.”','Psalm 37:23 (KJV)']};
var TH_IDS=REGIONS.filter(function(r){ return r.mode==='think'; }).map(function(r){ return r.id; });
var TH_OVER={cerebrum:'th_cerebrum',neocortex:'th_neocortex',cerebellum:'th_cerebellum'}, TH_OVERS=['th_cerebrum','th_neocortex','th_cerebellum'];
var PRIORITY_TH=TH_IDS.filter(function(id){ return TH_OVERS.indexOf(id)<0 || id==='th_cerebrum'; });
var THINK_MAP={callosum:'th_commissural',cerebellum:'th_cerebellum'};
CORTEX_IDS.forEach(function(id){ THINK_MAP[id]='th_cerebrum'; });
var TH_ALSO={th_projection:['thalamus'],th_loop:['thalamus']};
var CB_ZONES=['th_cb_vermis','th_cb_para','th_cb_lat','th_cb_floc'];
var tView='cerebrum', thBuilt=false, thCer=new THREE.Group(), thNeo=new THREE.Group(), thCb=new THREE.Group(), TH_G={cerebrum:thCer,neocortex:thNeo,cerebellum:thCb};
var thPick={cerebrum:[],neocortex:[],cerebellum:[]}, thPaths=[], thStn=[], thAnch: Record<string, Record<string, any>>={cerebrum:{},neocortex:{},cerebellum:{}}, thCerMats=[], cbMesh=null, thXrayBefore=false;
var TH_C={cerebrum:BRAIN_C,neocortex:new THREE.Vector3(0,-0.14,0),cerebellum:new THREE.Vector3(1.0,-0.1,0.1)};
var TH_DEF={cerebrum:{az:30*Math.PI/180,el:15*Math.PI/180},neocortex:{az:35*Math.PI/180,el:14*Math.PI/180},cerebellum:{az:-72*Math.PI/180,el:24*Math.PI/180}};
var TH_FIT={cerebrum:1,neocortex:1.05,cerebellum:1.55};
thCer.visible=thNeo.visible=thCb.visible=false; scene.add(thCer); scene.add(thNeo); scene.add(thCb);
function isThink(id){ return !!(id && R[id] && R[id].mode==='think'); }
function thSel(){ return (isThink(selected) && TH_OVERS.indexOf(selected)<0)?selected:null; }
function cbClear(){ return selected==='th_cb_nuclei' || selected==='th_cb_ped'; }
// the cerebellum's outer shape: a unit direction -> a point on the folded surface
function cbShape(dx,dy,dz){
  var ax=Math.abs(dx), r=1;
  r-=0.14*Math.exp(-Math.pow(dx/0.09,2))*Math.max(0,-dz)*(1-0.7*Math.max(0,dy));       // notch at the back between the hemispheres
  r-=0.32*Math.exp(-Math.pow(dx/0.32,2))*Math.pow(Math.max(0,dz),2)*(1-0.5*smooth(0.25,0.5,dy));   // hollow at the front for the brainstem
  r+=0.06*Math.exp(-Math.pow(dx/0.13,2))*Math.max(0,dy)*Math.max(0,-dz+0.3);            // raised vermis on top
  r+=0.07*Math.pow(ax,2)*Math.max(0,-dz)*(1-ax);                                         // rounded hemispheres at the back
  var x=1.1*dx*r, y=0.62*dy*r, z=0.8*dz*r;
  if(y>0) y*=0.95; else y*=1.08;
  y-=0.08*ax*ax;
  // folia run in arcs around the front notch, where the peduncles enter
  var d=Math.hypot(x,y+0.05,z-0.62), k=1;
  k-=0.05*Math.pow(Math.abs(Math.cos(d*60)),4);
  k-=0.07*Math.exp(-Math.pow((d-0.8)/0.022,2))*smooth(-0.15,0.1,dy);                  // primary fissure (top)
  k-=0.06*Math.exp(-Math.pow((dy+0.12)/0.035,2))*(1-smooth(0.0,0.4,dz));               // horizontal fissure (around the back)
  k-=0.06*Math.exp(-Math.pow((d-0.5)/0.022,2))*(1-smooth(-0.35,-0.15,dy));             // posterolateral fissure (underneath)
  return [x*k,(y+0.05)*k-0.05,(z-0.62)*k+0.62];
}
function cbZone(dx,dy,dz){
  var phi=Math.atan2(dy,dz), ax=Math.abs(dx);
  if(phi>-1.45 && phi<-0.5 && (ax<0.12 || (ax>0.42 && ax<0.82 && phi>-1.3))) return 3;
  return ax<0.13?0:(ax<0.36?1:2);
}
function buildThink(){
  if(thBuilt) return; thBuilt=true;
  function V(a){ return new THREE.Vector3(a[0],a[1],a[2]); }
  var rnd=(function(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })(20240613);
  function rr(a,b){ return a+(b-a)*rnd(); }
  function tmat(c,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.5,metalness:0},o||{})); }
  function treg(id,m,view,o){
    o=o||{};
    m.userData={region:id,think:true,view:view,kind:o.kind||'part',pri:o.pri||2,vol:!!o.vol,box:o.parent?1:0,tex:m.userData.tex||null,grp:TH_G[view],
      base:[m.material.color.r,m.material.color.g,m.material.color.b],op0:m.material.opacity};
    if(o.kind==='path') thPaths.push(m);
    if(o.ro) m.renderOrder=o.ro;
    R[id].meshes.push(m); (o.parent||TH_G[view]).add(m);
    if(!o.nopick) thPick[view].push(m);
    if(view==='cerebrum' && thCerMats.indexOf(m.material)<0){ m.material.transparent=true; thCerMats.push(m.material); }
    return m;
  }
  // collect small pieces and merge each kind into one mesh (far fewer draw calls)
  var buckets={}, border=[];
  function put(id,view,key,mesh,o){ var k=id+'|'+view+'|'+key; if(!buckets[k]){ buckets[k]={id:id,view:view,list:[],o:o||{}}; border.push(k); } buckets[k].list.push(mesh); return mesh; }
  function flush(){
    border.forEach(function(k){
      var b=buckets[k], L=b.list, first=L[0], m=first;
      if(L.length>1){
        var mat=first.material, tex=null;
        if(first.userData.tex){ tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; mat=mat.clone(); mat.emissiveMap=tex; }
        m=new THREE.Mesh(mergeMeshes(L),mat); m.userData.tex=tex; m.renderOrder=first.renderOrder;
        L.forEach(function(o){ o.geometry.dispose(); });
      }
      treg(b.id,m,b.view,b.o);
    });
    buckets={}; border=[];
  }
  function mesh(geo,mat,p,s?){ var m=new THREE.Mesh(geo,mat); if(p) m.position.set(p[0],p[1],p[2]); if(s) m.scale.set(s[0],s[1],s[2]); return m; }
  function curveOf(pts){ return new THREE.CatmullRomCurve3(pts.map(V),false,'centripetal'); }
  function tube(pts,r,mat,rad?){ var c=curveOf(pts); return new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(6,Math.round(c.getLength()*40)),r,rad||6,false),mat); }
  function seg(a,b,r,mat){ return new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(a),V(b)),1,r,5,false),mat); }
  function pulseMesh(pts,r,col,step?){
    var c=curveOf(pts), L=c.getLength(), tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping;
    tex.repeat.set(Math.max(1,Math.round(L/(step||0.16))),1); tex.offset.x=rnd();
    var m=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(10,Math.round(L*55)),r,7,false),tmat(col,{emissive:col,emissiveMap:tex,roughness:0.4}));
    m.userData.tex=tex; return m;
  }
  function stations(id,view,list){ list.forEach(function(st){
    var el=document.createElement('div'); el.className='label stn'; el.style.setProperty('--c',R[id].color); el.innerHTML='<i class="dot"></i>'; el.appendChild(document.createTextNode(st[0]));
    labelsEl.appendChild(el); thStn.push({el:el,p:st[1].isVector3?st[1].clone():V(st[1]),n:st[2]?(st[2].isVector3?st[2].clone():V(st[2]).normalize()):null,id:id,view:view}); }); }
  function anch(view,id,p,n?){ thAnch[view][id]={p:p.isVector3?p.clone():V(p),n:n?(n.isVector3?n.clone():V(n).normalize()):null}; }
  function both(fn){ [1,-1].forEach(fn); }
  function M(s,pts){ return pts.map(function(p){ return [s*p[0],p[1],p[2]]; }); }

  /* ---------------- cerebrum: white-matter tracts and ventricles (brain coordinates, shown in X-ray) */
  var AS=R.th_association.color, CM=R.th_commissural.color, PJ=R.th_projection.color;
  var ARC=[[0.55,0.02,0.42],[0.57,0.14,0.2],[0.56,0.2,-0.08],[0.53,0.13,-0.32],[0.53,-0.03,-0.42],[0.55,-0.15,-0.28]],
      SLF=[[0.4,0.36,0.56],[0.45,0.42,0.22],[0.46,0.41,-0.12],[0.43,0.33,-0.48]],
      UNC=[[0.25,-0.06,0.6],[0.36,-0.11,0.38],[0.45,-0.15,0.3],[0.53,-0.16,0.43]],
      ILF=[[0.33,0.0,-0.86],[0.45,-0.1,-0.5],[0.5,-0.17,-0.1],[0.52,-0.2,0.25]],
      IFOF=[[0.28,0.06,-0.86],[0.4,-0.02,-0.4],[0.43,-0.04,0.05],[0.36,0.02,0.4],[0.27,0.08,0.68]],
      CIN=[[0.11,0.38,0.5],[0.11,0.53,0.2],[0.11,0.54,-0.15],[0.11,0.45,-0.42],[0.15,0.22,-0.58],[0.22,-0.03,-0.44],[0.29,-0.16,-0.16]];
  both(function(s){
    [[ARC,0.017],[SLF,0.014],[UNC,0.013],[ILF,0.013],[IFOF,0.012],[CIN,0.012]].forEach(function(t){ put('th_association','cerebrum','p',pulseMesh(M(s,t[0]),t[1],AS),{kind:'path',pri:2}); });
    // projection fibers: corona radiata -> internal capsule -> cerebral peduncle
    [[0.42,0.58,0.42],[0.46,0.63,0.16],[0.45,0.62,-0.1],[0.42,0.55,-0.36],[0.63,0.33,0.28],[0.67,0.36,-0.02],[0.62,0.3,-0.3],[0.34,0.4,0.6]].forEach(function(p,i){
      var icz=0.03+p[2]*0.22, ic=[0.22,0.1,icz];
      put('th_projection','cerebrum','p',pulseMesh(M(s,[p,[p[0]*0.6+0.09,p[1]*0.55+0.08,p[2]*0.55+icz*0.45],ic,[0.13,-0.1,0.0],[0.07,-0.36,-0.06]]),0.011,PJ),{kind:'path',pri:2});
    });
  });
  var CCZ=[0.58,0.47,0.25,0,-0.25,-0.45,-0.56], CCY=[0.27,0.40,0.47,0.49,0.46,0.40,0.30];
  function ccY(z){ for(var i=1;i<CCZ.length;i++){ if(z>=CCZ[i]){ var t=(z-CCZ[i])/(CCZ[i-1]-CCZ[i]); return CCY[i]+(CCY[i-1]-CCY[i])*t; } } return CCY[CCY.length-1]; }
  [0.46,0.3,0.12,-0.06,-0.24,-0.4,-0.52].forEach(function(z,i){
    var y=ccY(z), w=(i===0||i===6)?0.45:0.6, d=(i%2)?1:-1;
    put('th_commissural','cerebrum','p',pulseMesh([[-d*w,y-0.13,z+(i===0?0.08:(i===6?-0.08:0))],[-d*0.3,y+0.015,z],[0,y+0.01,z],[d*0.3,y+0.015,z],[d*w,y-0.13,z+(i===0?0.08:(i===6?-0.08:0))]],0.012,CM),{kind:'path',pri:2});
  });
  var LC=R.th_loop.color;
  both(function(s){
    function L(pts,r?){ put('th_loop','cerebrum','p',pulseMesh(M(s,pts),r||0.017,LC,0.13),{kind:'path',pri:2}); }
    [[0.42,0.56,0.32],[0.42,0.5,-0.3]].forEach(function(c){ L([c,[0.3,0.3,c[2]*0.5],[0.2,0.08,0.02],[0.09,-0.16,0.03],[0.05,-0.38,0.07]]); });   // cortex -> pons
    L([[0.05,-0.38,0.07],[0.0,-0.42,0.06],[-0.08,-0.43,0.03],[-0.17,-0.42,-0.12],[-0.27,-0.4,-0.33],[-0.34,-0.38,-0.55],[-0.38,-0.36,-0.72]],0.019);              // crosses, middle peduncle -> cerebellum
    L([[-0.24,-0.4,-0.66],[-0.2,-0.38,-0.5],[-0.13,-0.32,-0.32],[-0.04,-0.2,-0.13],[0.04,-0.06,-0.07],[0.13,0.08,-0.05]]);                                       // dentate -> superior peduncle -> crosses -> thalamus
    [[0.42,0.58,0.06],[0.36,0.44,0.46]].forEach(function(c){ L([[0.13,0.08,-0.05],[0.2,0.22,0.02],[0.3,0.4,c[2]*0.7],c]); });               // thalamus -> motor and prefrontal cortex
  });
  put('th_commissural','cerebrum','p',pulseMesh([[-0.46,-0.15,0.2],[-0.22,-0.03,0.25],[0,0.0,0.27],[0.22,-0.03,0.25],[0.46,-0.15,0.2]],0.013,CM),{kind:'path',pri:2});
  both(function(s){
  });
  flush();
  // label anchors and stations (cerebrum)
  function sp(d,s?,l?){ return surfacePoint(d,s||1,l==null?0.02:l); }
  function nd(d){ return new THREE.Vector3(d[0],d[1],d[2]).normalize(); }
  anch('cerebrum','th_cerebrum',sp(lat(0.25,0.3)),nd(lat(0.25,0.3)));
  anch('cerebrum','th_hemispheres',sp([0.25,0.95,0.15],-1),[-0.2,1,0.1]);
  anch('cerebrum','th_association',[0.56,0.2,-0.08]); anch('cerebrum','th_commissural',[0,0.5,0.12]); anch('cerebrum','th_projection',[0.42,0.45,0.05]);
  function ca(id){ return [anchors[id].p,anchors[id].n]; }
  stations('th_hemispheres','cerebrum',[['Left hemisphere',sp(lat(-0.15,0.55),1),nd(lat(-0.15,0.55))],['Right hemisphere',sp(lat(-0.15,0.55),-1),[-0.8,0.55,-0.15]],['Longitudinal fissure',[0,0.72,0.3],[0,1,0.2]]]);
  stations('th_association','cerebrum',[['Arcuate fasciculus',[0.56,0.2,-0.08]],['Superior longitudinal fasciculus',[0.45,0.42,0.22]],['Uncinate fasciculus',[0.45,-0.15,0.3]],['Cingulum',[0.11,0.54,-0.15]],['Inferior longitudinal fasciculus',[0.45,-0.1,-0.5]]]);
  stations('th_commissural','cerebrum',[['Corpus callosum',[0,0.5,0.0]],['Anterior commissure',[0.22,-0.03,0.25]]]);
  anch('cerebrum','th_loop',[0.36,0.44,0.46]);
  stations('th_loop','cerebrum',[['1. Cortex sends plans',[0.42,0.56,0.32]],['2. Pons (relay)',[0.05,-0.4,0.08]],['3. Middle peduncle: into the cerebellum',[-0.2,-0.42,-0.18]],['4. Cerebellum',[-0.38,-0.36,-0.72]],['5. Superior peduncle: back out',[-0.08,-0.26,-0.22]],['6. Thalamus (relay)',[0.13,0.08,-0.05]],['7. Back to the cortex',[0.42,0.58,0.06]]]);
  stations('th_projection','cerebrum',[['Corona radiata',[0.42,0.45,0.05]],['Internal capsule',[0.22,0.1,0.02]],['Cerebral peduncle',[0.07,-0.3,-0.05]]]);

  /* ---------------- neocortex: an enlarged block of the six layers */
  var LY=[0.9,0.74,0.612,0.196,0.036,-0.348,-0.7], LIDS=['th_l1','th_l2','th_l3','th_l4','th_l5','th_l6'], XW=0.9, ZW=0.55;
  LIDS.forEach(function(id,i){
    var h=LY[i]-LY[i+1], g=new THREE.BoxGeometry(2*XW,h,2*ZW), y=(LY[i]+LY[i+1])/2;
    var m=mesh(g,tmat(R[id].color,{transparent:true,opacity:0.2,depthWrite:false,roughness:0.8}),[0,y,0]);
    treg(id,m,'neocortex',{pri:1,vol:true,ro:1});
    var e=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:R[id].color,transparent:true,opacity:0.7}));
    e.position.set(0,y,0); thNeo.add(e);
    anch('neocortex',id,[XW,y,ZW]);
  });
  (function(){
    var g=new THREE.BoxGeometry(2*XW,0.45,2*ZW), m=mesh(g,tmat(R.th_wm.color,{transparent:true,opacity:0.22,depthWrite:false,roughness:0.8}),[0,-0.925,0]);
    treg('th_wm',m,'neocortex',{pri:1,vol:true,ro:1});
    var e=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:'#8d99ae',transparent:true,opacity:0.6})); e.position.set(0,-0.925,0); thNeo.add(e);
    var wmm=tmat('#dfe5ee',{roughness:0.35});
    for(var i=0;i<16;i++){ var y=rr(-1.1,-0.75), z=rr(-0.5,0.5); put('th_wm','neocortex','f',tube([[-XW,y,z],[-0.3,y+rr(-0.04,0.04),z+rr(-0.05,0.05)],[0.3,y+rr(-0.04,0.04),z+rr(-0.05,0.05)],[XW,y,z]],0.014,wmm),{pri:2}); }
    anch('neocortex','th_wm',[XW,-0.925,ZW]);
  })();
  // pia mater and a small artery diving into the cortex (decoration)
  var pia=mesh(new THREE.BoxGeometry(2*XW,0.012,2*ZW),tmat('#f4a6ad',{transparent:true,opacity:0.45,depthWrite:false}),[0,0.906,0]); thNeo.add(pia);
  var art=tmat('#e03131',{roughness:0.35,emissive:'#5a0d0d'});
  thNeo.add(tube([[-XW,0.93,-0.2],[-0.3,0.94,-0.1],[0.2,0.93,0.05],[XW,0.93,0.25]],0.022,art,8));
  [[-0.45,-0.14],[0.15,0.03],[0.62,0.18]].forEach(function(q){ thNeo.add(tube([[q[0],0.93,q[1]],[q[0]+0.02,0.6,q[1]],[q[0]-0.03,0.1,q[1]+0.02],[q[0],-0.5,q[1]]],0.01,art)); });
  // pyramidal neurons
  var PYM=tmat(R.th_pyramidal.color,{roughness:0.4,emissive:R.th_pyramidal.color,emissiveIntensity:0.12});
  var pyrL5=null, cells={l23:[],l5:[],l6:[],st:[],bk:[]};
  function pyr(x,y,z,s,top,axTo){
    put('th_pyramidal','neocortex','c',mesh(new THREE.ConeGeometry(0.024*s,0.07*s,10),PYM,[x,y,z]),{pri:3});
    var ax=x+rr(-0.04,0.04), az=z+rr(-0.03,0.03), mid=[x+rr(-0.03,0.03),(y+top)/2,z+rr(-0.03,0.03)];
    put('th_pyramidal','neocortex','c',tube([[x,y+0.03*s,z],mid,[ax,top,az]],0.006*s,PYM),{pri:3});
    for(var o=0;o<2;o++){ var t=0.35+0.3*o, b=[x+(mid[0]-x)*t*2,y+(top-y)*t,z+(mid[2]-z)*t*2], a=rnd()*6.28;
      put('th_pyramidal','neocortex','c',tube([b,[b[0]+Math.cos(a)*0.08,b[1]+0.05,b[2]+Math.sin(a)*0.06]],0.0035*s,PYM),{pri:3}); }
    if(top>0.7) for(var k=0;k<4;k++){ var a2=k/4*6.28+rnd(), L=rr(0.1,0.16);
      put('th_pyramidal','neocortex','c',tube([[ax,top,az],[ax+Math.cos(a2)*L*0.5,top+0.05,az+Math.sin(a2)*L*0.4],[ax+Math.cos(a2)*L,Math.min(0.885,top+0.08),az+Math.sin(a2)*L*0.7]],0.004*s,PYM),{pri:3}); }
    for(var j=0;j<5;j++){ var a3=j/5*6.28+rnd(), L2=rr(0.08,0.13)*s;
      put('th_pyramidal','neocortex','c',tube([[x,y-0.025*s,z],[x+Math.cos(a3)*L2*0.5,y-0.05*s,z+Math.sin(a3)*L2*0.5],[x+Math.cos(a3)*L2,y-0.06*s-rr(0,0.05),z+Math.sin(a3)*L2]],0.004*s,PYM),{pri:3}); }
    put('th_pyramidal','neocortex','c',tube([[x,y-0.035*s,z],[x+rr(-0.02,0.02),(y+axTo)/2,z],[x+rr(-0.03,0.03),axTo,z+rr(-0.03,0.03)]],0.0028*s,PYM),{pri:3});
  }
  for(var i=0;i<10;i++){ var p23=[rr(-0.75,0.75),rr(0.26,0.56),rr(-0.42,0.42)]; cells.l23.push(p23); pyr(p23[0],p23[1],p23[2],0.8,rr(0.76,0.82),rr(-0.2,0.1)); }
  [[-0.5,-0.14,0.18],[-0.12,-0.2,-0.2],[0.25,-0.12,0.22],[0.6,-0.18,-0.12]].forEach(function(p){ cells.l5.push(p); pyr(p[0],p[1],p[2],1.35,rr(0.77,0.82),-1.0); });
  pyrL5=cells.l5[2];
  for(var i6=0;i6<5;i6++){ var p6=[rr(-0.75,0.75),rr(-0.62,-0.42),rr(-0.42,0.42)]; cells.l6.push(p6); pyr(p6[0],p6[1],p6[2],0.85,rr(0.08,0.2),-0.95); }
  // spiny stellate cells in layer IV
  var STM=tmat(R.th_stellate.color,{roughness:0.4,emissive:R.th_stellate.color,emissiveIntensity:0.15});
  for(var si=0;si<9;si++){ var x=rr(-0.75,0.75), y=rr(0.08,0.15), z=rr(-0.42,0.42); cells.st.push([x,y,z]);
    put('th_stellate','neocortex','c',mesh(new THREE.SphereGeometry(0.022,12,9),STM,[x,y,z]),{pri:3});
    for(var d=0;d<7;d++){ var u=rr(-1,1), a=rnd()*6.28, q=Math.sqrt(1-u*u), L=rr(0.05,0.085);
      put('th_stellate','neocortex','c',tube([[x,y,z],[x+q*Math.cos(a)*L*0.55,y+u*L*0.45,z+q*Math.sin(a)*L*0.55],[x+q*Math.cos(a)*L,y+u*L*0.75,z+q*Math.sin(a)*L]],0.004,STM),{pri:3}); } }
  // inhibitory interneurons: basket cells and Martinotti cells
  var INM=tmat(R.th_inter.color,{roughness:0.4,emissive:R.th_inter.color,emissiveIntensity:0.15});
  [[-0.3,0.42,-0.1],[0.45,0.3,0.25],[-0.62,-0.05,-0.3],[0.05,-0.25,0.35],[0.4,-0.1,-0.3]].forEach(function(p){ cells.bk.push(p);
    put('th_inter','neocortex','c',mesh(new THREE.SphereGeometry(0.02,12,9),INM,p),{pri:3});
    for(var k=0;k<4;k++){ var a=k/4*6.28+rnd(), L=rr(0.14,0.24), e=[p[0]+Math.cos(a)*L,p[1]+rr(-0.05,0.05),p[2]+Math.sin(a)*L*0.7];
      put('th_inter','neocortex','c',tube([p,[p[0]+Math.cos(a)*L*0.5,p[1]+rr(-0.04,0.04),p[2]+Math.sin(a+0.5)*L*0.35],e],0.0035,INM),{pri:3});
      put('th_inter','neocortex','c',mesh(new THREE.SphereGeometry(0.009,8,6),INM,e),{pri:3}); } });
  var mart=[[-0.2,-0.5,0.1],[0.62,-0.4,0.3],[0.15,-0.05,-0.38]];
  mart.forEach(function(p){
    put('th_inter','neocortex','c',mesh(new THREE.SphereGeometry(0.02,12,9),INM,p),{pri:3});
    var top=[p[0]+0.03,0.82,p[2]];
    put('th_inter','neocortex','c',tube([p,[p[0]+0.02,(p[1]+0.82)/2,p[2]+0.02],top],0.0035,INM),{pri:3});
    [-1,1].forEach(function(d){ put('th_inter','neocortex','c',tube([top,[top[0]+d*0.12,0.85,top[2]+0.03],[top[0]+d*0.26,0.84,top[2]-0.04]],0.0035,INM),{pri:3}); });
  });
  // the canonical signal flow (animated)
  var CC=R.th_circuit.color;
  [[-0.55,-0.25],[-0.2,0.3],[0.1,-0.3],[0.4,0.15],[0.7,-0.2]].forEach(function(q){
    var b=[q[0]+0.02,0.13,q[1]];
    put('th_circuit','neocortex','p',pulseMesh([[q[0],-1.15,q[1]],[q[0]+0.03,-0.7,q[1]],[q[0]-0.02,-0.2,q[1]+0.02],b],0.009,CC),{kind:'path',pri:3});
    [-1,1].forEach(function(d){ put('th_circuit','neocortex','p',pulseMesh([b,[b[0]+d*0.08,0.15,b[1]+0.04],[b[0]+d*0.15,0.11,b[1]+d*0.06]],0.006,CC),{kind:'path',pri:3}); });
  });
  cells.st.slice(0,4).forEach(function(s,i){ var t=cells.l23[i]; put('th_circuit','neocortex','p',pulseMesh([s,[(s[0]+t[0])/2,0.3,(s[2]+t[2])/2],t],0.006,CC),{kind:'path',pri:3}); });
  cells.l23.slice(4,7).forEach(function(s,i){ var t=cells.l5[i]; put('th_circuit','neocortex','p',pulseMesh([s,[(s[0]+t[0])/2,0.1,(s[2]+t[2])/2],t],0.006,CC),{kind:'path',pri:3}); });
  [cells.l23[7],cells.l23[8]].forEach(function(s,i){ put('th_circuit','neocortex','p',pulseMesh([s,[s[0],-0.3,s[2]],[s[0]+0.1,-0.85,s[2]],[XW-0.1,-0.85-0.08*i,s[2]],[XW+0.25,-0.8-0.08*i,s[2]]],0.007,CC),{kind:'path',pri:3}); });
  cells.l5.slice(0,3).forEach(function(s){ put('th_circuit','neocortex','p',pulseMesh([s,[s[0],-0.6,s[2]],[s[0]+0.04,-1.15,s[2]],[s[0]+0.06,-1.32,s[2]]],0.008,CC),{kind:'path',pri:3}); });
  cells.l6.slice(0,2).forEach(function(s){ put('th_circuit','neocortex','p',pulseMesh([s,[s[0]-0.03,-0.85,s[2]],[s[0]-0.06,-1.32,s[2]]],0.007,CC),{kind:'path',pri:3}); });
  // a cortical column with its minicolumns (shown when chosen)
  var COL=tmat(R.th_column.color,{transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide});
  treg('th_column',mesh(new THREE.CylinderGeometry(0.3,0.3,1.6,40,1,true),COL,[0,0.1,0]),'neocortex',{pri:2,vol:true,ro:2,kind:'col'});
  var CR=tmat(R.th_column.color,{roughness:0.4});
  [0.9,-0.7].forEach(function(y){ var t=mesh(new THREE.TorusGeometry(0.3,0.006,6,48),CR,[0,y,0]); t.rotation.x=Math.PI/2; put('th_column','neocortex','r',t,{pri:2,kind:'col'}); });
  for(var mc=0;mc<7;mc++){ var a=mc/6*6.28, rr0=mc===6?0:0.17, mx=Math.cos(a)*rr0, mz=Math.sin(a)*rr0;
    for(var yy=0.84;yy>-0.66;yy-=0.11) put('th_column','neocortex','r',mesh(new THREE.SphereGeometry(0.012,8,6),CR,[mx+rr(-0.012,0.012),yy,mz+rr(-0.012,0.012)]),{pri:2,kind:'col'}); }
  flush();
  anch('neocortex','th_pyramidal',[pyrL5[0],pyrL5[1],pyrL5[2]]);
  anch('neocortex','th_stellate',cells.st[0]); anch('neocortex','th_inter',cells.bk[0]);
  anch('neocortex','th_circuit',[-0.52,-0.9,-0.25]); anch('neocortex','th_column',[0,0.9,0.3]);
  stations('th_pyramidal','neocortex',[['Apical dendrite',[pyrL5[0],0.35,pyrL5[2]]],['Dendrite tuft in layer I',[pyrL5[0],0.83,pyrL5[2]]],['Cell body',[pyrL5[0]+0.03,pyrL5[1],pyrL5[2]]],['Basal dendrites',[pyrL5[0]+0.1,pyrL5[1]-0.08,pyrL5[2]]],['Axon to white matter',[pyrL5[0],-0.62,pyrL5[2]]]]);
  stations('th_inter','neocortex',[['Basket cell',cells.bk[1]],['Martinotti cell',mart[0]]]);
  stations('th_stellate','neocortex',[['Spiny stellate cell',cells.st[3]]]);
  stations('th_circuit','neocortex',[['From the thalamus',[0.4,-1.1,0.15]],['Layer IV to layers II/III',cells.st[1]],['To other cortical areas',[XW+0.2,-0.8,cells.l23[7][2]]],['To brainstem and spinal cord',[cells.l5[0][0]+0.06,-1.3,cells.l5[0][2]]],['Back to the thalamus',[cells.l6[0][0]-0.06,-1.3,cells.l6[0][2]]]]);
  stations('th_column','neocortex',[['Minicolumn',[0.17,0.4,0]]]);
  stations('th_wm',  'neocortex',[['Myelinated axons',[0.3,-0.92,0.3]]]);

  /* ---------------- cerebellum: whole organ, deep nuclei, peduncles and an enlarged folium */
  (function(){
    var g=new THREE.SphereGeometry(1,320,200); g.rotateZ(Math.PI/2);
    var p=g.attributes.position, n=p.count, zone=new Uint8Array(n);
    for(var i=0;i<n;i++){
      var dx=p.getX(i), dy=p.getY(i), dz=p.getZ(i), l=Math.hypot(dx,dy,dz)||1; dx/=l; dy/=l; dz/=l;
      var q=cbShape(dx,dy,dz); p.setXYZ(i,q[0],q[1],q[2]); zone[i]=cbZone(dx,dy,dz);
    }
    g.computeVertexNormals();
    g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));
    cbMesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.55,metalness:0,transparent:true,opacity:1}));
    treg('th_cerebellum',cbMesh,'cerebellum',{pri:3,kind:'cbcortex',ro:3});
    cbMesh.userData.zone=zone;
  })();
  function cbP(d,lift?){ var l=Math.hypot(d[0],d[1],d[2]), u=[d[0]/l,d[1]/l,d[2]/l], q=cbShape(u[0],u[1],u[2]); return [q[0]+u[0]*(lift||0.02),q[1]+u[1]*(lift||0.02),q[2]+u[2]*(lift||0.02)]; }
  anch('cerebellum','th_cb_vermis',cbP([0,0.55,-0.83]),[0,0.6,-0.8]); anch('cerebellum','th_cb_para',cbP([0.24,0.75,-0.6]),[0.2,0.8,-0.55]);
  anch('cerebellum','th_cb_lat',cbP([0.78,0.1,-0.6]),[0.8,0.1,-0.6]); anch('cerebellum','th_cb_floc',cbP([0.62,-0.55,0.55]),[0.5,-0.6,0.6]);
  stations('th_cerebellum','cerebellum',[['Anterior lobe',cbP([0.3,0.62,0.73]),[0.2,0.7,0.6]],['Primary fissure',cbP([0.35,Math.sin(1.95),Math.cos(1.95)],0.03),[0.2,0.9,-0.3]],['Posterior lobe',cbP([0.45,0.2,-0.87]),[0.4,0.2,-0.9]],
    ['Horizontal fissure',cbP([0.5,Math.sin(-2.75)*0.86,Math.cos(-2.75)*0.86],0.03),[0.4,-0.3,-0.9]],['Flocculonodular lobe',cbP([0.6,-0.6,0.52]),[0.5,-0.6,0.6]]]);
  stations('th_cb_floc','cerebellum',[['Flocculus',cbP([-0.62,-0.55,0.55]),[-0.5,-0.6,0.6]],['Nodulus',cbP([0,Math.sin(-1.1),Math.cos(-1.1)]),[0,-0.9,0.4]]]);
  // deep nuclei
  var NUM=tmat(R.th_cb_nuclei.color,{roughness:0.35,emissive:R.th_cb_nuclei.color,emissiveIntensity:0.2});
  var dg=new THREE.SphereGeometry(1,40,28), dp=dg.attributes.position;
  for(var k=0;k<dp.count;k++){ var x: any=dp.getX(k), y: any=dp.getY(k), z: any=dp.getZ(k), f=1+0.13*Math.sin(9*Math.atan2(y,z))*Math.sqrt(Math.max(0,1-x*x)); dp.setXYZ(k,x*f,y*f,z*f); }
  dg.computeVertexNormals();
  var NUC={dentate:[0.38,-0.02,0.18],emboliform:[0.23,0.0,0.24],globose:[0.16,-0.03,0.2],fastigial:[0.06,0.06,0.28]};
  both(function(s){
    put('th_cb_nuclei','cerebellum','n',mesh(dg.clone(),NUM,[s*NUC.dentate[0],NUC.dentate[1],NUC.dentate[2]],[0.1,0.075,0.13]),{pri:2});
    put('th_cb_nuclei','cerebellum','n',mesh(new THREE.SphereGeometry(1,16,12),NUM,[s*NUC.emboliform[0],NUC.emboliform[1],NUC.emboliform[2]],[0.03,0.035,0.07]),{pri:2});
    put('th_cb_nuclei','cerebellum','n',mesh(new THREE.SphereGeometry(1,16,12),NUM,[s*NUC.globose[0],NUC.globose[1],NUC.globose[2]],[0.03,0.03,0.05]),{pri:2});
    put('th_cb_nuclei','cerebellum','n',mesh(new THREE.SphereGeometry(1,16,12),NUM,[s*NUC.fastigial[0],NUC.fastigial[1],NUC.fastigial[2]],[0.035,0.035,0.05]),{pri:2});
  });
  dg.dispose();
  anch('cerebellum','th_cb_nuclei',NUC.dentate);
  stations('th_cb_nuclei','cerebellum',[['Dentate',[NUC.dentate[0]+0.04,NUC.dentate[1]-0.06,NUC.dentate[2]]],['Emboliform',NUC.emboliform],['Globose',[-NUC.globose[0],NUC.globose[1],NUC.globose[2]]],['Fastigial',[NUC.fastigial[0],NUC.fastigial[1]+0.04,NUC.fastigial[2]]]]);
  // brainstem stub for context (not selectable)
  var stemM=tmat('#c9b8a6',{transparent:true,opacity:0.3,depthWrite:false,roughness:0.7});
  var stem=mesh(new THREE.CylinderGeometry(0.24,0.18,1.9,28,1,false),stemM,[0,-0.22,0.98]); stem.renderOrder=4; thCb.add(stem);
  var pons=mesh(new THREE.SphereGeometry(1,28,18),stemM,[0,0.04,1.04],[0.36,0.3,0.28]); pons.renderOrder=4; thCb.add(pons);
  // peduncles: input through the middle and inferior, output through the superior (animated)
  var PC=R.th_cb_ped.color, PED: Record<string, any>={};
  both(function(s){
    var mcp=M(s,[[0.16,0.02,1.0],[0.34,0.0,0.8],[0.45,-0.03,0.5],[0.5,-0.04,0.22]]), icp=M(s,[[0.12,-0.62,0.95],[0.22,-0.42,0.74],[0.3,-0.22,0.48],[0.34,-0.12,0.25]]),
        scp=M(s,[[0.36,-0.01,0.2],[0.27,0.18,0.5],[0.14,0.45,0.82],[0.05,0.62,0.96]]);
    put('th_cb_ped','cerebellum','p',pulseMesh(mcp,0.07,PC,0.22),{kind:'path',pri:2});
    put('th_cb_ped','cerebellum','p',pulseMesh(icp,0.045,PC,0.2),{kind:'path',pri:2});
    put('th_cb_ped','cerebellum','p',pulseMesh(scp,0.045,PC,0.2),{kind:'path',pri:2});
    if(s>0) PED={mcp:mcp[1],icp:icp[1],scp:scp[2]};
  });
  anch('cerebellum','th_cb_ped',PED.mcp);
  stations('th_cb_ped','cerebellum',[['Middle peduncle: in from the pons',PED.mcp],['Inferior peduncle: in from cord and olive',PED.icp],['Superior peduncle: out to thalamus',PED.scp]]);
  flush();

  // one folium, enlarged, beside the cerebellum
  var fol=new THREE.Group(); fol.position.set(2.25,-0.12,0.15); fol.rotation.y=0.32; thCb.add(fol);
  var FX=0.5, FZ=0.32, FL: any[]=[[0.5,0.02,'#ffd6e7'],[0.02,-0.04,'#ff8fab'],[-0.04,-0.45,'#b2f2bb'],[-0.45,-0.7,'#dee2e6']];
  FL.forEach(function(l){ var h=l[0]-l[1], g=new THREE.BoxGeometry(2*FX,h,2*FZ);
    treg('th_cb_folium',mesh(g,tmat(l[2],{transparent:true,opacity:0.22,depthWrite:false,roughness:0.8}),[0,(l[0]+l[1])/2,0]),'cerebellum',{pri:1,vol:true,ro:1,parent:fol});
    var e=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:'#c48aa5',transparent:true,opacity:0.55})); e.position.set(0,(l[0]+l[1])/2,0); fol.add(e); });
  var PKM=tmat(R.th_cb_purkinje.color,{roughness:0.4,emissive:R.th_cb_purkinje.color,emissiveIntensity:0.15});
  var pkX=[-0.3,0,0.3], trunks=[];
  pkX.forEach(function(px){
    put('th_cb_purkinje','cerebellum','c',mesh(new THREE.SphereGeometry(0.032,14,10),PKM,[px,-0.01,0]),{pri:3,parent:fol});
    put('th_cb_purkinje','cerebellum','c',seg([px,0.0,0],[px,-0.7,0],0.006,PKM),{pri:3,parent:fol});
    put('th_cb_purkinje','cerebellum','c',seg([px,0.02,0],[px,0.1,0],0.011,PKM),{pri:3,parent:fol});
    var tr=[];
    (function br(y,z,ang,len,d,r){
      var y2=Math.min(0.47,y+Math.cos(ang)*len), z2=clamp(z+Math.sin(ang)*len,-FZ+0.03,FZ-0.03), xx=px+rr(-0.012,0.012);
      put('th_cb_purkinje','cerebellum','c',seg([px,y,z],[xx,y2,z2],r,PKM),{pri:3,parent:fol});
      if(d>=5) tr.push([xx,y2,z2]);
      if(d>0 && y2<0.46){ br(y2,z2,clamp(ang-rr(0.35,0.6),-1.25,1.25),len*0.8,d-1,r*0.8); br(y2,z2,clamp(ang+rr(0.35,0.6),-1.25,1.25),len*0.8,d-1,r*0.8); }
    })(0.1,0,0,0.11,6,0.009);
    trunks.push(tr);
  });
  var GRM=tmat(R.th_cb_granule.color,{roughness:0.45,emissive:R.th_cb_granule.color,emissiveIntensity:0.12}), gcs=[];
  for(var gi=0;gi<170;gi++){ var gp=[rr(-FX+0.03,FX-0.03),rr(-0.42,-0.08),rr(-FZ+0.03,FZ-0.03)]; gcs.push(gp); put('th_cb_granule','cerebellum','c',mesh(new THREE.SphereGeometry(0.013,8,6),GRM,gp),{pri:3,parent:fol}); }
  for(var pf=0;pf<30;pf++){ var py=rr(0.06,0.46), pz=rr(-FZ+0.03,FZ-0.03);
    put('th_cb_granule','cerebellum','c',seg([-FX,py,pz],[FX,py,pz],0.0035,GRM),{pri:3,parent:fol});
    if(pf<10){ var gc=gcs[pf]; gc[2]=pz; put('th_cb_granule','cerebellum','c',seg([gc[0],gc[1],pz],[gc[0],py,pz],0.003,GRM),{pri:3,parent:fol}); } }
  var MO=R.th_cb_mossy.color, MOM=tmat(MO,{roughness:0.4,emissive:MO,emissiveIntensity:0.25}), ros=[];
  [[-0.38,-0.15],[-0.1,0.2],[0.18,-0.18],[0.4,0.12]].forEach(function(q){
    var b=[q[0],-0.38,q[1]];
    put('th_cb_mossy','cerebellum','p',pulseMesh([[q[0]+0.03,-0.72,q[1]],[q[0],-0.55,q[1]+0.02],b],0.008,MO,0.12),{kind:'path',pri:3,parent:fol});
    for(var k=0;k<3;k++){ var e=[q[0]+rr(-0.14,0.14),rr(-0.32,-0.12),q[1]+rr(-0.1,0.1)]; ros.push(e);
      put('th_cb_mossy','cerebellum','p',pulseMesh([b,[(b[0]+e[0])/2,(b[1]+e[1])/2+0.03,(b[2]+e[2])/2],e],0.006,MO,0.12),{kind:'path',pri:3,parent:fol});
      put('th_cb_mossy','cerebellum','r',mesh(new THREE.SphereGeometry(0.026,10,8),MOM,e,[1,0.8,1]),{pri:3,parent:fol}); }
  });
  var CL=R.th_cb_climbing.color;
  pkX.forEach(function(px,i){
    var pts=[[px+0.06,-0.72,0.05],[px+0.05,-0.3,0.04],[px+0.035,-0.06,0.02]];
    for(var t=0;t<=14;t++){ var y=0.0+t*0.022, a=t*1.25; pts.push([px+0.02*Math.cos(a),y,0.02*Math.sin(a)]); }
    var tip=trunks[i][Math.floor(trunks[i].length*0.4)]||[px,0.4,0.1];
    pts.push([px+0.015,0.36,tip[2]*0.5]); pts.push([tip[0]+0.012,tip[1]-0.02,tip[2]]);
    put('th_cb_climbing','cerebellum','p',pulseMesh(pts,0.006,CL,0.1),{kind:'path',pri:3,parent:fol});
  });
  flush();
  fol.updateMatrixWorld(true);
  function F(a){ return fol.localToWorld(V(a)); }
  anch('cerebellum','th_cb_folium',F([FX,0.35,FZ])); anch('cerebellum','th_cb_purkinje',F([0.3,-0.01,0])); anch('cerebellum','th_cb_granule',F([-0.2,-0.3,FZ]));
  anch('cerebellum','th_cb_mossy',F(ros[0])); anch('cerebellum','th_cb_climbing',F([0.06,-0.4,0.05]));
  stations('th_cb_folium','cerebellum',[['Molecular layer',F([-FX,0.3,FZ])],['Purkinje cell layer',F([-FX,-0.01,FZ])],['Granular layer',F([-FX,-0.25,FZ])],['White matter',F([-FX,-0.58,FZ])]]);
  stations('th_cb_purkinje','cerebellum',[['Fan-shaped dendrites',F([0,0.38,0.12])],['Cell body',F([0,-0.01,0])],['Axon to deep nuclei',F([0,-0.6,0])]]);
  stations('th_cb_granule','cerebellum',[['Parallel fibers',F([FX,0.3,0.1])],['Granule cells',F([0,-0.3,0])]]);
  stations('th_cb_mossy','cerebellum',[['Mossy fiber rosettes',F(ros[4])],['From pons, cord and inner ear',F([0.18,-0.68,-0.18])]]);
  stations('th_cb_climbing','cerebellum',[['Wraps the Purkinje dendrites',F([0,0.2,0.02])],['From the inferior olive',F([0.36,-0.68,0.05])]]);
  // a magnifier linking a spot on the cerebellum to the enlarged folium
  var spot=V(cbP([0.82,0.35,-0.45],0.01)), lm=new THREE.LineBasicMaterial({color:'#8fa3c8',transparent:true,opacity:0.55}), lp=[];
  [[-FX,0.5,FZ],[-FX,0.5,-FZ],[-FX,-0.7,FZ],[-FX,-0.7,-FZ]].forEach(function(c){ var w=F(c); lp.push(spot.x,spot.y,spot.z,w.x,w.y,w.z); });
  var lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3)); thCb.add(new THREE.LineSegments(lg,lm));
  var ring=mesh(new THREE.SphereGeometry(0.05,16,12),tmat('#f4a6c6',{emissive:'#f4a6c6',emissiveIntensity:0.5}),[spot.x,spot.y,spot.z]); thCb.add(ring);
  setThinkAnchors();
}
function setThinkAnchors(){
  TH_IDS.forEach(function(id){ var a=thAnch[tView][id]; if(a) anchors[id]={p:a.p,n:a.n}; else delete anchors[id]; });
}
function applyThinkVis(){
  if(!thBuilt) return;
  var on=mode==='think';
  thCer.visible=on && tView==='cerebrum' && xrayT>0.02; thNeo.visible=on && tView==='neocortex'; thCb.visible=on && tView==='cerebellum';
  R.th_column.meshes.forEach(function(m){ m.visible=selected==='th_column'; });
}
function thLabelOK(id){
  if(!thBuilt || !anchors[id]) return false;
  var r=R[id]; if(r.tv!==tView || (TH_OVERS.indexOf(id)>=0 && id!=='th_cerebrum')) return false;
  var s=thSel(); if(s && s!==id) return false;
  if(tView==='cerebrum') return r.inner?xrayT>0.5:xrayT<0.5;
  if(id==='th_column') return selected==='th_column';
  if(id==='th_cb_nuclei') return cbClear();
  return true;
}
function applyThinkColors(){
  if(!thBuilt) return;
  var sel=thSel(), hov=isThink(hovered)?hovered:null, NEU=[0.86,0.88,0.92], WH=[1,1,1], with_=(sel && TH[sel] && TH[sel].with)||[];
  function litOf(id){ return !sel || sel===id || with_.indexOf(id)>=0; }
  // cerebrum: color the real cortex by lobe
  var st=CORTEX_IDS.map(function(cid){ var part=THINK_MAP[cid], c=hexArr(R[part].color), o;
    if(!sel) o=mix(NEU,c,0.93); else if(sel===part) o=mix(c,WH,0.06); else o=mix(NEU,c,0.14);
    if(hov===part) o=mix(o,WH,0.28); return [o[0]*0.84,o[1]*0.84,o[2]*0.84]; });
  cortexMeshes.forEach(function(m,mi){
    var col=m.geometry.attributes.color, fr=m.userData.faceReg, vr=m.userData.vReg, v2=m.userData.vReg2, vm=m.userData.vMix, fu=m.userData.fUni, a=col.array, hc=null;
    if(sel==='th_hemispheres' || (!sel && hov==='th_hemispheres')){ hc=hexArr(mi===0?'#5b8def':'#ff8fa3'); if(!sel) hc=mix(hc,WH,0.2); }
    for(var f=0;f<fr.length;f++){ if(hc || fu[f]){ var cq=hc||st[vr[f*3]], o=f*9; a[o]=a[o+3]=a[o+6]=cq[0]; a[o+1]=a[o+4]=a[o+7]=cq[1]; a[o+2]=a[o+5]=a[o+8]=cq[2]; } else for(var kq=0,o=f*9;kq<3;kq++,o+=3){ var cr=cCol(st,vr,v2,vm,f*3+kq); a[o]=cr[0]; a[o+1]=cr[1]; a[o+2]=cr[2]; } }
    col.needsUpdate=true;
  });
  BRAIN_IDS.forEach(function(id){
    var r=R[id]; if(r.kind==='cortex') return;
    var t=THINK_MAP[id], c, k=0, op;
    if(t){ var lit=litOf(t); c=mix(NEU,hexArr(R[t].color),lit?0.85:0.15); if(hov===t) c=mix(c,WH,0.28); k=sel===t?0.25:0; op=lit?0.9:0.12; }
    else { var also=sel && TH_ALSO[sel] && TH_ALSO[sel].indexOf(id)>=0; c=also?[0.9,0.84,0.7]:[0.62,0.65,0.72]; op=also?0.7:0; }
    var seen=[];
    r.meshes.forEach(function(m){ if(m.userData.keep || seen.indexOf(m.material)>=0) return; seen.push(m.material);
      m.material.color.setRGB(c[0],c[1],c[2]); m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k); m.material.userData.seOp=op; });
  });
  R.cerebellum.meshes.forEach(function(m){ var see=sel==='th_loop'; m.material.transparent=true; m.material.opacity=see?0.3:1; m.material.depthWrite=!see; });
  // the model's own parts
  TH_IDS.forEach(function(id){
    var lit=litOf(id), h=hov===id;
    R[id].meshes.forEach(function(m){
      var u=m.userData; if(u.kind==='cbcortex') return;
      var c=lit?u.base:mix(u.base,[0.62,0.65,0.72],0.75); if(h) c=mix(c,WH,0.28);
      m.material.color.setRGB(c[0],c[1],c[2]);
      var k=u.kind==='path'?((sel===id||h)?0.85:(lit?0.55:0.12)):(sel===id?0.22:(lit?0.08:0));
      m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k);
      if(u.op0<1 || u.view==='cerebrum'){ var o=lit?u.op0*(sel===id?1.6:1):u.op0*(u.view==='cerebrum'?0.04:0.35); o=Math.min(o,0.95); if(u.view==='cerebrum') m.material.userData.thOp=o; else m.material.opacity=o; }
    });
  });
  // cerebellum surface by functional zone; see-through when its inner parts are chosen
  if(cbMesh){
    var zc=CB_ZONES.map(function(z){ var c=hexArr(R[z].color), o=!sel?mix(NEU,c,0.92):(sel===z?c:mix(NEU,c,0.12)); if(hov===z || hov==='th_cerebellum') o=mix(o,WH,0.28); return o; });
    var col=cbMesh.geometry.attributes.color, a=col.array, zn=cbMesh.userData.zone;
    for(var i=0;i<zn.length;i++){ var c=zc[zn[i]]; a[i*3]=c[0]; a[i*3+1]=c[1]; a[i*3+2]=c[2]; }
    col.needsUpdate=true;
    var clear=cbClear(); cbMesh.material.opacity=clear?0.2:1; cbMesh.material.depthWrite=!clear; cbMesh.userData.vol=clear; cbMesh.userData.pri=clear?1:3;
  }
}
function setTView(v,keep?){
  if(v===tView) return;
  tView=v;
  [['#tvCer','cerebrum'],['#tvNeo','neocortex'],['#tvCb','cerebellum']].forEach(function(b){ var on=b[1]===v; $(b[0]).classList.toggle('on',on); $(b[0]).setAttribute('aria-selected',on?'true':'false'); });
  ['cerebrum','neocortex','cerebellum'].forEach(function(t){ app.classList.toggle('tv-'+t,t===v); });
  setThinkAnchors();
  if(!keep && isThink(selected) && R[selected].tv!==v){ selected=null; panel.classList.remove('open'); app.classList.remove('panel-open'); }
  setHover(null); applyVisibility(); refreshUI(); layout();
  if(keep) return;
  if(sideLayout()) select(TH_OVER[v]); else resetView();
}
function thinkFocus(r){
  var v=r.view||TH_DEF[r.tv], at=r.at?new THREE.Vector3(r.at[0],r.at[1],r.at[2]):TH_C[r.tv];
  if(r.tv==='cerebellum' && /^th_cb_(folium|purkinje|granule|mossy|climbing)$/.test(r.id)){ at=thAnch.cerebellum.th_cb_purkinje.p.clone(); at.y+=0.02; }
  tgt.az=tgt.az+wrap(v.az*Math.PI/180-tgt.az); tgt.el=v.el*Math.PI/180; tgt.zoom=r.zoom||1; CENTER_T.copy(at);
}
function thinkPickAt(){
  var list=thPick[tView].filter(function(m){ return m.visible && m.userData.grp.visible; });
  if(tView==='cerebrum') list=list.concat(pickables.filter(function(m){ return m.visible; }));
  var hits=rc.intersectObjects(list,false), vol=null;
  for(var i=0;i<hits.length;i++){
    var x=hits[i], u=x.object.userData, id=null, pri=2, isVol=false;
    if(u.cortex){ id=THINK_MAP[CORTEX_IDS[u.faceReg[x.faceIndex]]]; isVol=xrayT>0.5; pri=1; }
    else if(u.think){ id=u.kind==='cbcortex'?CB_ZONES[u.zone[x.face.a]]:u.region; isVol=u.vol; pri=u.pri; if(u.view==='cerebrum' && x.object.material.userData.thOp<0.2) id=null; }
    else { id=THINK_MAP[u.region]||null; if(u.deep && (x.object.material.opacity<0.2)) id=null; if(u.region==='cerebellum' && thSel()==='th_loop'){ isVol=true; pri=1; } }
    if(!id) continue;
    if(!isVol){ if(vol && vol.box && (u.box||0)!==vol.box) return vol.id; return id; }
    if(!vol || pri>vol.pri) vol={id:id,pri:pri,box:u.box||0};
  }
  return vol?vol.id:null;
}
function updateThinkStations(taken){
  if(!thStn.length) return;
  var on=mode==='think' && showLabels && isThink(selected);
  thStn.forEach(function(st){
    if(!on || st.id!==selected || st.view!==tView){ setLbl(st.el,false); return; }
    if(st.n){ tmpD.copy(camera.position).sub(st.p).normalize(); if(st.n.dot(tmpD)<0.1){ setLbl(st.el,false); return; } }
    tmpV.copy(st.p).project(camera); if(tmpV.z>1){ setLbl(st.el,false); return; }
    var y=(-tmpV.y*0.5+0.5)*H, w=(st.el._w||(st.el._w=st.el.offsetWidth||100))+6, x=lblX(st.el,(tmpV.x*0.5+0.5)*W,y);
    if(y<labTop || y>labBot){ setLbl(st.el,false); return; }
    for(var i=0;i<taken.length;i++){ var t=taken[i]; if(Math.abs(x-t.x)<(w+t.w)/2 && Math.abs(y-t.y)<22){ setLbl(st.el,false); return; } }
    taken.push({x:x,y:y,w:w}); setLbl(st.el,true,x,y);
  });
}
function thFrame(dt){
  if(!thBuilt) return;
  var cv=tView==='cerebrum' && xrayT>0.02; thCer.visible=cv;
  if(cv) for(var i=0;i<thCerMats.length;i++){ var m=thCerMats[i]; m.opacity=xrayT*(m.userData.thOp!=null?m.userData.thOp:1); m.depthWrite=xrayT>0.95 && (m.userData.thOp==null || m.userData.thOp>0.5); }
  if(signalsOn) for(var j=0;j<thPaths.length;j++){ var p=thPaths[j]; if(p.visible && p.userData.grp.visible) p.userData.tex.offset.x-=dt*0.8; }
}
function xrayTo(on){ xray=on; $('#bXray').setAttribute('aria-pressed',on?'true':'false'); }
function enterThink(){
  buildThink(); thXrayBefore=xray; xrayTo(false);
  ['cerebrum','neocortex','cerebellum'].forEach(function(t){ app.classList.toggle('tv-'+t,t===tView); });
  setThinkAnchors();
}
function leaveThink(){ xrayTo(thXrayBefore); R.cerebellum.meshes.forEach(function(m){ m.material.transparent=false; m.material.depthWrite=true; m.material.opacity=1; m.material.needsUpdate=true; }); }
function thChips(title,ids){
  var tree=$('#pTree'); tree.appendChild(el('h3',null,title));
  var kd=el('div','kids');
  ids.forEach(function(id){ var b=el('button','chip'); b.style.setProperty('--c',R[id].color); b.innerHTML='<i class="dot"></i>'; b.appendChild(document.createTextNode(R[id].short)); b.addEventListener('click',function(){ select(id); }); kd.appendChild(b); });
  tree.appendChild(kd);
}
function fillThink(r){
  var d=TH[r.id]||{}, tree=$('#pTree');
  tree.hidden=false;
  if(d.stats){ var fx=el('div','facts'); d.stats.forEach(function(s){ var c=el('div'); c.appendChild(el('b',null,s[0])); c.appendChild(el('span',null,s[1])); fx.appendChild(c); }); tree.appendChild(fx); }
  senseList('What it does',r.funcs);
  if(d.how) senseList('How it works',d.how,TH_OVERS.indexOf(r.id)<0 && (r.id==='th_circuit'||r.id==='th_cb_folium'||r.id==='th_projection'||r.id==='th_cerebellum'));
  if(d.deep) senseList('A deeper look',d.deep);
  if(TH_OVERS.indexOf(r.id)>=0){
    thChips('Explore its parts',TH_IDS.filter(function(id){ return R[id].tv===r.tv && id!==r.id; }));
    thChips('The other thinking organs',d.rel||[]);
    var vs=TH_VERSE[r.id]; if(vs){ var q=el('div','verse',vs[0]); q.appendChild(el('small',null,vs[1])); tree.appendChild(q); }
  } else {
    var rel=(d.rel||[]).slice(); if(rel.indexOf(TH_OVER[r.tv])<0) rel.push(TH_OVER[r.tv]);
    thChips('Related parts',rel);
  }
}
$('#tvCer').addEventListener('click',function(){ setTView('cerebrum'); });
$('#tvNeo').addEventListener('click',function(){ setTView('neocortex'); });
$('#tvCb').addEventListener('click',function(){ setTView('cerebellum'); });

/* ------------------------------------------------------------ lobe details (Brain mode) */
var LOBES={
 frontal:{name:'Frontal lobe',color:'#4f8df7',members:['prefrontal','premotor','motor','broca'],
  about:'The largest lobe, about a third of the cortex. It lies in front of the central groove and above the lateral groove. It plans, decides, controls impulses, produces speech and sends the commands that move your body.',
  stats:[['~⅓','of the cortex'],['4','main gyri on its outer side'],['~25','age by which it is fully mature']],
  verse:['“A man’s heart deviseth his way: but the LORD directeth his steps.”','Proverbs 16:9 (KJV)']},
 parietal:{name:'Parietal lobe',color:'#2fbf88',members:['sensory','parietal'],
  about:'The lobe behind the central groove and above the temporal lobe. It feels touch and body position and combines the senses into a map of the space around you, so you can reach, point, read and count.',
  stats:[['3','main parts'],['3, 1, 2','area numbers of the touch strip'],['39 & 40','angular and supramarginal areas']],
  verse:['“Thou hast beset me behind and before, and laid thine hand upon me.”','Psalm 139:5 (KJV)']},
 temporal:{name:'Temporal lobe',color:'#f2674b',members:['temporal','auditory','wernicke'],
  about:'The lobe on each side below the lateral groove, beside the ears. It handles hearing, understanding language, recognizing faces and objects, and, through the hippocampus on its inner side, forming new memories.',
  stats:[['3','gyri on its outer side'],['41 & 42','area numbers of the hearing cortex'],['2','key inner parts: hippocampus and amygdala']],
  verse:['“So then faith cometh by hearing, and hearing by the word of God.”','Romans 10:17 (KJV)']},
 occipital:{name:'Occipital lobe',color:'#c05cdb',members:['occipital'],
  about:'The lobe at the back of the head, above the cerebellum. It is devoted almost entirely to vision, turning signals from the eyes into edges, colors, motion and shapes.',
  stats:[['17','area number of the primary visual cortex'],['V1–V5','main visual areas'],['2','streams leaving it: “what” and “where”']],
  verse:['“Open thou mine eyes, that I may behold wondrous things out of thy law.”','Psalm 119:18 (KJV)']},
 insular:{name:'Insular lobe',color:'#ffa94d',members:['insula'],
  about:'A hidden lobe folded deep inside the lateral groove and covered by flaps of the frontal, parietal and temporal lobes. It senses the body’s inner state and turns it into feelings.',
  stats:[['3','short gyri at the front'],['2','long gyri at the back'],['Hidden','under the opercula']],
  verse:['“Rejoice with them that do rejoice, and weep with them that weep.”','Romans 12:15 (KJV)']},
 limbic:{name:'Limbic lobe',color:'#ff7eb6',members:['cingulate'],
  about:'A ring of cortex on the inner surface of each hemisphere, curving around the corpus callosum and brainstem. With the hippocampus and amygdala, it links emotion, motivation and memory.',
  stats:[['3','parts of the cingulate: front, middle, back'],['24','area number of the front cingulate'],['1937','year the Papez circuit was described']],
  verse:['“And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.”','Philippians 4:7 (KJV)']}
};
var LOBE_INFO={
 prefrontal:{lobe:'frontal',
  marks:['Brodmann areas 9, 10, 11, 46 and 47, among others','Dorsolateral part (outer side): working memory and planning','Orbitofrontal part (above the eyes): weighing rewards and social behavior','Ventromedial part (inner side): linking emotion with decisions','Blood supply: the anterior and middle cerebral arteries'],
  how:['It holds goals and rules in mind while other areas carry out the work.','It sends “top-down” signals that strengthen what matters and quiet distractions.','It receives information from every sense and from emotion and memory areas, so it can weigh the whole situation.','The chemical dopamine helps it hold information in mind. Too little or too much makes this harder.'],
  more:['It is one of the last areas to mature. Myelin keeps being added into the mid-twenties.','Damage to the orbitofrontal part can leave test scores and intelligence normal but badly impair judgment in real life.','It is active when people weigh right and wrong, wait for a later reward, or consider how their actions affect others.']},
 premotor:{lobe:'frontal',
  marks:['Brodmann area 6, just in front of the motor strip','Supplementary motor area on the inner surface: sequences and starting movement','Frontal eye fields (area 8): moving the eyes on purpose'],
  how:['It prepares movements before they happen, using what you see and hear.','The supplementary motor area organizes sequences, such as the steps of tying a shoe.','It sends signals to the motor cortex and also directly down to the spinal cord.'],
  more:['Some cells here fire both when you perform an action and when you watch someone else do it, which may help in learning by watching.','Damage to the supplementary motor area can briefly leave a person unable to start moving or speaking, even though they are not paralyzed.']},
 motor:{lobe:'frontal',
  marks:['Precentral gyrus, Brodmann area 4','Giant Betz cells in layer V send fibers down to the spinal cord','The leg area lies on the inner surface near the midline. The face is low on the side.','Blood supply: the leg area from the anterior cerebral artery, the arm and face from the middle cerebral artery'],
  how:['Commands travel down the corticospinal tract, through the internal capsule and the brainstem.','Most fibers (about 85 to 90 percent) cross to the other side at the bottom of the medulla.','They connect with motor neurons in the spinal cord, which make the muscles contract.','Each spot controls groups of muscles working together, not single muscles.'],
  more:['Wilder Penfield mapped this body map, the motor homunculus, by gently stimulating the brain during surgery in the 1930s and 1940s.','Practice enlarges the areas you use. Skilled musicians have larger finger areas.','This is why a stroke can weaken the leg more than the arm, or the arm and face more than the leg, depending on which artery is blocked.']},
 sensory:{lobe:'parietal',
  marks:['Postcentral gyrus, Brodmann areas 3, 1 and 2','A second touch area sits lower, just above the lateral groove','The same body layout as the motor strip: leg on the inner surface, face low on the side'],
  how:['Touch and position signals arrive from the thalamus: the body through one relay (VPL) and the face through another (VPM).','Area 3b handles basic touch, area 1 texture, and area 2 size, shape and position.','Signals then pass back into the parietal lobe so you can recognize objects by feel.'],
  more:['The map can reorganize. After an amputation, nearby areas such as the face can take over the hand area, one cause of phantom sensations.','Recognizing an object by touch alone, such as a key in your pocket, is called stereognosis.']},
 parietal:{lobe:'parietal',
  marks:['Superior parietal lobule (areas 5 and 7): body awareness and reaching','Inferior parietal lobule: supramarginal gyrus (area 40) and angular gyrus (area 39)','Intraparietal sulcus between them: number sense and eye–hand control','Precuneus on the inner surface: mental imagery and memory'],
  how:['It combines touch, body position, vision and hearing into maps of the space around you.','It forms the upper, “where and how,” stream of vision, which guides reaching and grasping.','It helps move your attention from one place to another.'],
  more:['Damage to the left angular gyrus can cause Gerstmann syndrome: trouble writing, calculating, naming fingers and telling left from right.','The right parietal lobe watches both sides of space, while the left mainly watches the right side. This is why neglect usually follows right-sided damage.','The intraparietal sulcus is active whenever you compare amounts, even in young children.']},
 occipital:{lobe:'occipital',
  marks:['Calcarine sulcus on the inner surface, lined by the primary visual cortex (V1, area 17)','Visual association areas 18 and 19 around it','Cuneus above the calcarine sulcus, lingual gyrus below','Blood supply: mainly the posterior cerebral artery'],
  how:['The optic radiations bring signals from the LGN of the thalamus.','V1 keeps a precise map of what you see, and the center of vision gets the most space.','Nearby areas extract contours, color (V4) and motion (V5).','A lower stream to the temporal lobe recognizes what things are. An upper stream to the parietal lobe tracks where they are.'],
  more:['The upper half of what you see is mapped below the calcarine sulcus, and the lower half above it.','A stroke in one posterior cerebral artery removes the same half of vision in both eyes, often sparing the very center (macular sparing).','In people blind from birth, the occipital lobe helps with reading Braille and with hearing.']},
 temporal:{lobe:'temporal',
  marks:['Superior, middle and inferior temporal gyri on its outer side','Fusiform gyrus on the underside: faces and written words','Inner (medial) part: the hippocampus, amygdala and entorhinal cortex','Blood supply: mainly the middle cerebral artery, with the posterior cerebral artery underneath'],
  how:['The lower visual stream ends here, recognizing objects, faces and places.','The upper temporal gyrus on the left helps you understand speech.','The hippocampus binds new experiences into memories, which are later stored across the cortex.','The front tip (temporal pole) links knowledge with names and feelings.'],
  more:['Temporal lobe epilepsy is the most common focal epilepsy in adults. Seizures may begin with a rising feeling in the stomach or a sudden sense of déjà vu.','The left temporal lobe stores word meanings, while the right helps with voices, tone and melody.','Damage to both inner temporal lobes, as in the patient H.M., causes severe difficulty forming new memories.']},
 auditory:{lobe:'temporal',
  marks:['Heschl’s gyrus (the transverse temporal gyri), Brodmann areas 41 and 42','Planum temporale just behind it, often larger on the left','Belt and parabelt areas around it for more complex sounds'],
  how:['Sound signals travel from the cochlea through the brainstem and the inferior colliculus to the MGN of the thalamus, then here.','Each ear sends signals to both sides of the brain.','Pitches are laid out in order across it (tonotopy).'],
  more:['Tiny differences in timing and loudness between the two ears, worked out in the brainstem, tell the brain where a sound came from.','In rare “pure word deafness,” hearing works but speech sounds like meaningless noise.','Musical training strengthens and sharpens responses in the auditory cortex.']},
 broca:{lobe:'frontal',
  marks:['Inferior frontal gyrus: pars opercularis (area 44) and pars triangularis (area 45)','Just in front of the motor areas for the face, lips and tongue','Linked to Wernicke’s area by the arcuate fasciculus'],
  how:['It plans the sequence of speech sounds and passes the plan to the motor cortex.','It builds sentence structure, or grammar.','It also helps you understand long or complex sentences.'],
  more:['In people who use sign language, damage here disrupts signing in a similar way, showing that it handles language, not just mouth movements.','Paul Broca’s original patient’s brain is still preserved in Paris.','Language is controlled mainly by the left hemisphere in about 95 percent of right-handed people.']},
 wernicke:{lobe:'temporal',
  marks:['Back part of the superior temporal gyrus (area 22), often extending toward areas 39 and 40','Right next to the auditory cortex'],
  how:['It matches speech sounds to words and their meanings.','It sends information to Broca’s area through the arcuate fasciculus.','Through links with the visual areas, it also supports reading.'],
  more:['Damage to the arcuate fasciculus causes conduction aphasia: speech and understanding are fairly good, but repeating words is very hard.','People with Wernicke’s aphasia are often unaware that their speech does not make sense.']},
 insula:{lobe:'insular',
  marks:['Covered by the frontal, parietal and temporal opercula','Short gyri at the front and long gyri at the back, separated by the central sulcus of the insula','Blood supply: branches of the middle cerebral artery'],
  how:['The back part receives signals about the body’s inner state (interoception) from the thalamus.','The front part combines these signals with emotion, producing feelings such as thirst, disgust or a racing heart.','The main taste cortex lies in the insula and the overlying frontal operculum.'],
  more:['With the front of the cingulate cortex, it forms the salience network, which notices what matters right now and shifts attention to it.','It is active both when you feel pain and when you see someone you love in pain.','In a 2007 study, smokers who had damage to the insula were far more likely to quit easily, without cravings.']},
 cingulate:{lobe:'limbic',
  marks:['Cingulate gyrus, arching above the corpus callosum','Front (areas 24, 32 and 33), middle and back (areas 23 and 31) parts','The cingulum, a white-matter bundle, runs inside it'],
  how:['The front part detects conflicts and mistakes and adds the unpleasant feeling to pain.','The back part takes part in memory and self-reflection.','It links emotion areas with the prefrontal cortex to guide what you do next.'],
  more:['Within about a tenth of a second after a mistake, a brain wave called the error-related negativity appears, generated near the front of the cingulate.','In 1937, James Papez described a circuit linking the cingulate, hippocampus and thalamus that is central to emotion and memory.']}
};
function lobeList(box,title,items){ box.appendChild(el('h3',null,title)); var l=el('ul'); items.forEach(function(t){ l.appendChild(el('li',null,t)); }); box.appendChild(l); }
function fillLobe(r){
  var box=$('#pMore'), d=(!r.mode && mode==='brain')?LOBE_INFO[r.id]:null;
  box.innerHTML=''; box.hidden=!d; if(!d) return;
  var L=LOBES[d.lobe], card=el('div','lobe'); card.style.setProperty('--lc',L.color);
  card.appendChild(el('b',null,'Part of the '+L.name.toLowerCase())); card.appendChild(el('p',null,L.about));
  var fx=el('div','facts'); L.stats.forEach(function(s){ var c=el('div'); c.appendChild(el('b',null,s[0])); c.appendChild(el('span',null,s[1])); fx.appendChild(c); }); card.appendChild(fx);
  var others=L.members.filter(function(id){ return id!==r.id; });
  if(others.length){ card.appendChild(el('small',null,'Other areas in this lobe')); var kd=el('div','kids');
    others.forEach(function(id){ var b=el('button','chip'); b.style.setProperty('--c',R[id].color); b.innerHTML='<i class="dot"></i>'; b.appendChild(document.createTextNode(R[id].short)); b.addEventListener('click',function(){ select(id); }); kd.appendChild(b); });
    card.appendChild(kd); }
  box.appendChild(card);
  lobeList(box,'Landmarks',d.marks); lobeList(box,'How it works',d.how); lobeList(box,'A closer look',d.more);
  var vs=el('div','verse',L.verse[0]); vs.appendChild(el('small',null,L.verse[1])); box.appendChild(vs);
}

/* ------------------------------------------------------------ the hardware of the mind */
var HW={
 hw_neuron:{stats:[['86 billion','neurons in the brain'],['~1 ms','length of one pulse'],['up to 1 m','longest axons']],
  how:['Dendrites receive chemical signals from other neurons and turn them into small electrical changes.',
   'These changes spread to the cell body and add up. If they reach a threshold at the axon hillock, the neuron fires.',
   'The action potential, a brief pulse, races down the axon. Myelin lets it leap from node to node.',
   'At the terminals, the pulse triggers the release of chemical messengers across synapses onto the next cells.',
   'The whole cycle takes a few thousandths of a second, and a neuron can repeat it hundreds of times a second.'],
  deep:['Neurons come in many shapes. Pyramidal cells, stellate cells, Purkinje cells and motor neurons all follow this same plan but with very different dendrites and axons.',
   'The electrical signal is not a current of electrons as in a wire. It is a wave of charged atoms (sodium and potassium ions) moving through channels in the cell membrane.',
   'A neuron uses most of its energy pumping ions back out after each pulse, which is why the brain needs about a fifth of the body’s energy.',
   'Neurons are born mostly before birth. A few new ones may appear in the hippocampus of adults, but the vast majority last a lifetime.'],
  rel:['hw_network','hw_matter','hw_connectome']},
 hw_soma:{how:['Rough endoplasmic reticulum, dense in neurons (once called Nissl bodies), builds proteins.','Mitochondria burn glucose and oxygen for energy.','Motor proteins carry finished proteins and vesicles out along the axon at up to 40 centimeters a day.'],
  deep:['The cell body is also where signals from all the dendrites finally meet and are summed before the axon decides whether to fire.'], with:['hw_nucleus'], rel:['hw_nucleus','hw_hillock']},
 hw_nucleus:{how:['Genes are copied into RNA, which leaves the nucleus and is translated into proteins.','Strong or repeated activity sends signals back to the nucleus that switch on genes needed for lasting change.'],
  deep:['Some RNA is shipped all the way out to dendrites and translated on the spot, so a single spine can build what it needs locally.'], rel:['hw_soma']},
 hw_dendrite:{how:['Chemical messengers open channels in the dendrite membrane, letting charged ions flow in or out.','The resulting voltage change spreads passively toward the cell body, fading with distance.','Dendrites also contain active channels that can boost or shape signals on the way.'],
  deep:['Thicker and shorter dendrites pass signals with less loss, so the geometry of the tree is part of the computation.','Dendrites can carry signals backward too: a pulse from the cell body spreads back into the tree and tells synapses that the neuron fired.'],
  with:['hw_spine'], rel:['hw_spine','hw_tree']},
 hw_spine:{how:['A spine has a bulbous head on a thin neck. The synapse sits on the head.','The thin neck limits how much calcium and other signals spill into the main dendrite, keeping each spine independent.','When a connection strengthens, the head grows and gains receptors.'],
  deep:['Spines come in shapes called thin, stubby and mushroom. Mushroom spines are the strongest and most stable, and are thought to hold long-term memories.'], rel:['hw_dendrite','hw_ltp']},
 hw_hillock:{how:['The initial segment has the highest density of voltage-gated sodium channels in the neuron.','When the voltage here reaches about −55 mV, the channels open and the action potential begins.'],
  deep:['Because the pulse starts here, inhibitory synapses placed close to the hillock have the final say over whether the neuron fires.'], with:['hw_axon'], rel:['hw_potential','hw_axon']},
 hw_axon:{how:['The pulse travels as a wave: sodium entering at one point depolarizes the next stretch of membrane, which fires in turn.','Behind the pulse the membrane is briefly unresponsive (refractory), so the signal travels only forward.','Inside, microtubule tracks carry cargo to and from the terminals.'],
  deep:['Axon diameter affects speed too: thicker axons conduct faster, which is why the squid’s giant axon, nearly a millimeter wide, was so useful to early researchers.'], with:['hw_myelin','hw_node'], rel:['hw_myelin','hw_node','hw_terminal']},
 hw_myelin:{how:['An oligodendrocyte process wraps the axon dozens of times, squeezing out the cytoplasm to leave tight layers of membrane.','The wrapping insulates the axon so that current flows down the inside to the next node instead of leaking out.'],
  deep:['Myelination follows a schedule: sensory and motor pathways are myelinated in infancy, while the prefrontal cortex finishes in the mid-twenties.','Learning a demanding skill, such as a musical instrument, can increase myelin in the tracts involved.'],
  with:['hw_glia'], rel:['hw_node','hw_glia','hw_speed']},
 hw_node:{how:['Each node is about 1 micrometer long and packed with sodium channels.','Current from one node flows rapidly through the insulated internode and triggers the next node.','Potassium channels cluster just under the myelin beside each node to reset the membrane.'],
  deep:['Jumping from node to node (saltatory conduction) uses far less energy than renewing the pulse along the whole axon.'], rel:['hw_myelin','hw_potential']},
 hw_glia:{how:['Each oligodendrocyte sends out many arms, each wrapping a segment of a nearby axon.','Astrocytes wrap blood vessels and synapses, controlling blood flow and mopping up spilled messengers.','Microglia patrol constantly, removing debris and pruning unused synapses.'],
  deep:['Glia also help decide which synapses survive: astrocytes and microglia both take part in pruning during development.'], rel:['hw_myelin','hw_white']},
 hw_terminal:{how:['The action potential opens calcium channels in the bouton.','Calcium makes vesicles fuse with the membrane and release their messenger into the synaptic gap.'],
  deep:['Boutons can also sit along the length of an axon, not only at its ends, so one axon makes contacts all along its path.'], rel:['hw_synapse','hw_vesicles']},
 hw_synapse:{stats:[['20–40 nm','width of the gap'],['~0.5 ms','from pulse to response'],['100+ trillion','synapses in the brain']],
  how:['The pulse arrives at the sending terminal and opens calcium channels.','Calcium makes vesicles fuse with the membrane and release neurotransmitter.','The messenger diffuses across the cleft in a fraction of a millisecond.','It binds receptors on the receiving cell, opening channels that excite or quiet it.','Transporters pump the messenger back or enzymes break it down, ending the signal.'],
  deep:['Some synapses are electrical rather than chemical: the cells touch through tiny pores and share current directly, with no delay.','Dendritic spines, axon terminals and even glial cells can all be part of one synapse; the astrocyte arm wrapping it is sometimes called the third partner.'],
  with:['hw_vesicles','hw_receptors'], rel:['hw_vesicles','hw_receptors','hw_terminal']},
 hw_vesicles:{how:['Vesicles are filled with messenger by pumps in their membrane.','A set of proteins called SNAREs docks them at the active zone, ready to go.','Calcium triggers fusion, and the empty vesicle is pulled back inside and refilled.'],
  deep:['Each terminal holds a few hundred vesicles, but only a handful are released per pulse. Strong synapses release more.'], rel:['hw_synapse','hw_receptors']},
 hw_receptors:{how:['Ionotropic receptors are channels: the messenger opens them and ions flow in within a millisecond.','Metabotropic receptors start chemical cascades inside the cell that last much longer.','Glutamate receptors (AMPA and NMDA) excite; GABA receptors quiet.'],
  deep:['The NMDA receptor acts as a coincidence detector: it opens only when the messenger arrives and the receiving cell is already active. This is the key step in strengthening a synapse.'], rel:['hw_synapse','hw_ltp']},
 hw_potential:{how:['At rest, pumps keep sodium outside and potassium inside, so the inside sits at about −70 mV.','Inputs push the voltage up. At about −55 mV, sodium channels open and sodium floods in, swinging the inside to about +30 mV.','Sodium channels shut and potassium channels open. Potassium flows out and the voltage falls back, briefly undershooting.','The pulse regenerates at each node of Ranvier and leaps down the axon.','Sodium channels recover within a few milliseconds, ready for the next pulse, while pumps work steadily in the background to keep the ion balance.'],
  deep:['Because every pulse is the same size, the neuron codes information in timing and rate: a stronger stimulus means more pulses per second.','The pulses in the model show this: watch them appear at each node as they travel.'],
  with:['hw_hillock','hw_axon','hw_node','hw_terminal'], rel:['hw_hillock','hw_node','hw_speed']},

 hw_network:{stats:[['1,000s','connections per neuron'],['4 : 1','excitatory to inhibitory synapses'],['billions','of such circuits']],
  how:['Axons from other cells end in boutons on the central neuron’s dendrites.','Excitatory inputs (green) push the cell toward firing. Inhibitory inputs (red) hold it back.','The dendrites carry all these small signals toward the cell body, where they add up.','If the sum crosses the threshold, the neuron fires and its axon carries the pulse to the next cell in the chain.'],
  deep:['Networks in the cortex are mostly local: most of a neuron’s connections come from cells within a millimeter. A smaller number of long axons link distant regions.',
   'Feedback is everywhere. Signals loop back onto earlier cells, which lets networks hold activity, compare predictions with reality and keep time.',
   'Cell assemblies, groups of neurons that tend to fire together, are thought to be how the brain represents an object, a word or a memory.'],
  rel:['hw_neuron','hw_connectome']},
 hw_tree:{how:['Primary dendrites leave the cell body and branch repeatedly, with thinner branches at each step.','Inputs from different sources tend to land on different parts of the tree: feedback from higher areas at the tips, local inputs near the body.'],
  deep:['Some neurons, such as cerebellar Purkinje cells, receive more than 100,000 inputs across their tree.'], rel:['hw_dendrite','hw_inputs']},
 hw_inputs:{how:['Excitatory boutons release glutamate, which lets positive ions in and raises the voltage.','Inhibitory boutons release GABA, which lets chloride in or potassium out and lowers the voltage.','Inhibitory cells often target the cell body and the start of the axon, where they can veto firing.'],
  deep:['Inhibition is not just a brake. By timing when groups of cells can fire, inhibitory interneurons create the brain’s rhythms.'], rel:['hw_sum','hw_tree']},
 hw_sum:{how:['Several inputs arriving within a few milliseconds add together (temporal summation).','Inputs on nearby branches merge as they flow toward the cell body (spatial summation).','Inhibitory inputs subtract. The net result is read at the axon hillock.','If it crosses threshold, the neuron fires. If not, the signals fade away.'],
  deep:['Dendrites can also fire local spikes when a cluster of nearby spines is active together, so a branch can act as a small computing unit of its own.'],
  with:['hw_tree','hw_inputs'], rel:['hw_inputs','hw_potential']},
 hw_ltp:{how:['When the sending cell fires just before the receiving cell, calcium enters the spine through NMDA receptors.','Calcium switches on enzymes that insert more AMPA receptors and enlarge the spine.','Over hours, new proteins make the change permanent. The spine grows a mushroom head and the bouton enlarges too.','Synapses that fire out of step, or rarely, lose receptors and shrink.'],
  deep:['The model shows a weak synapse on the left and a strengthened one on the right: a larger spine, more receptors and a larger bouton.',
   'Sleep helps sort synapses: strong ones are kept and many weak ones are trimmed, which may be why a good night’s sleep aids memory.'],
  rel:['hw_spine','hw_receptors']},
 hw_grow:{how:['Growth cones at the tips of young dendrites feel their way toward chemical signals and active axons.','Thin filopodia reach out, touch passing axons, and mature into spines if a connection forms.','Connections that carry useful activity are kept and strengthened.','Unused connections are tagged and removed by microglia.'],
  deep:['The model shows three ages: a newborn’s neuron with few branches, a toddler’s at the peak of branching, and an adult’s pruned, refined tree.',
   'Pruning removes roughly half of all synapses between early childhood and adulthood. The result is not a weaker brain but a more efficient one.'],
  rel:['hw_tree','hw_ltp']},

 hw_matter:{stats:[['2–4 mm','thick cortex ribbon'],['~40%','of brain volume is white matter'],['~150,000 km','of myelinated fibers']],
  how:['Grey matter holds cell bodies, dendrites and synapses, where signals are received, combined and stored.',
   'Axons leaving the grey matter gather into bundles, pick up myelin and run through the white matter to their targets.',
   'At the far end they enter grey matter again and end on dendrites and cell bodies.',
   'Deep grey nuclei sit inside the white matter and act as relays and selectors.'],
  deep:['The slice shows a coronal section through the middle of the brain: cortex ribbon, white matter, the corpus callosum bridging the hemispheres, the fluid-filled ventricles and the deep nuclei.',
   'Grey matter is folded into gyri and sulci so that a large sheet fits inside the skull; the folds also shorten the wiring between neighboring areas.',
   'In the spinal cord the arrangement is reversed: grey matter forms a butterfly shape in the middle, and white matter surrounds it.',
   'The two tissues mature on different schedules. Grey matter volume peaks in childhood and then thins as synapses are pruned, while white matter keeps growing into middle age.'],
  rel:['hw_neuron','hw_connectome']},
 hw_grey:{how:['Cell bodies, dendrites, unmyelinated axon segments and synapses are packed together with glia and capillaries.','The cortex ribbon is arranged in six layers and in vertical columns.','Deep nuclei are grey matter too: clusters of cell bodies inside the white matter.'],
  deep:['Grey matter has a rich blood supply because synapses are costly: most of the brain’s energy is spent in grey matter restoring ion balances after signals.'],
  with:['hw_deep'], rel:['hw_deep','hw_block']},
 hw_white:{how:['Axons are wrapped in myelin by oligodendrocytes and bundled into tracts.','Association tracts link regions within one hemisphere. Commissural tracts, mainly the corpus callosum, cross between hemispheres. Projection tracts run to and from the thalamus, brainstem and spinal cord.','The corona radiata fans out under the cortex and funnels into the internal capsule between the deep nuclei.'],
  deep:['Myelin thickness and axon diameter are tuned so that signals from different distances arrive in step, which matters for timing-sensitive tasks like hearing.'],
  rel:['hw_myelin','hw_arcs']},
 hw_deep:{how:['The thalamus receives sensory and motor signals and relays them to the cortex, which sends signals back.','The caudate and putamen receive input from the whole cortex. The globus pallidus sends the result to the thalamus.','The internal capsule, a thick band of white matter, passes between the thalamus and the basal ganglia.'],
  deep:['Because so many fibers squeeze through the internal capsule, a small stroke there can weaken the whole opposite side of the body.'], rel:['hw_grey','hw_white']},
 hw_block:{how:['The grey side (left) shows cell bodies with dendrites, thin unmyelinated axons and a capillary.','The white side (right) shows myelinated axons running in parallel.','The border between them is where the cortex gives way to the wiring beneath.'],
  deep:['Real tissue is far denser than any model can show: in the cortex, the space between cells is only about 20 nanometers wide.'], rel:['hw_grey','hw_white']},
 hw_speed:{how:['In the bare axon (top), the pulse is rebuilt along every stretch of membrane and moves slowly.','In the myelinated axon (bottom), current flows quickly through the insulated segments and the pulse is rebuilt only at the nodes.','The result is a signal that reaches its target up to 100 times sooner.'],
  deep:['Thick, heavily myelinated fibers carry touch and limb position at up to 120 m/s. Thin bare fibers carry dull aching pain at about 1 m/s, which is why a stubbed toe hurts twice: a sharp pain first, then a slow ache.'],
  rel:['hw_myelin','hw_node']},
 hw_mind:{stats:[['~0.3','link between cortex size and reasoning scores'],['faster','processing with better white matter'],['both','needed for thinking']],
  how:['Reasoning draws on a network of frontal and parietal grey matter working together.','White-matter tracts set how fast and how reliably those areas can exchange signals.','Working memory, attention and processing speed all depend on this coordination.','Practice reshapes both tissues: grey matter grows in the areas used, and the tracts between them become better organized.'],
  deep:['Brain size alone says little about a person. The link between total brain volume and intelligence scores is real but modest, and differences in how efficiently networks are organized matter more.',
   'In healthy aging, processing speed slows mainly because white matter wears, while knowledge and vocabulary, stored in grey matter, often keep growing.',
   'Children’s thinking skills develop as white-matter tracts mature, especially those linking the frontal and parietal lobes.',
   'Reading, music, exercise and sleep all have measurable effects on grey and white matter. The brain you have is shaped by how you use it.'],
  with:['hw_grey','hw_white'], rel:['hw_grey','hw_white','hw_connectome']},

 hw_connectome:{stats:[['~200 million','fibers in the corpus callosum'],['a few steps','between any two regions'],['tens of ms','to cross the brain']],
  how:['Each region computes locally in its grey matter.','Long white-matter tracts carry the results to other regions, often many centimeters away.','Hubs collect signals from many regions and pass them on, so information does not have to travel region by region.','The thalamus relays sensory input and helps coordinate the cortex. The corpus callosum keeps the two hemispheres in step.','Shared rhythms line up the timing so that signals from distant regions arrive when they can be used.'],
  deep:['The complete wiring map of a brain is called its connectome. The Human Connectome Project, begun in 2009, has mapped the major tracts and networks in more than a thousand people.',
   'Large-scale networks have been identified by watching which regions rise and fall together: a default mode network active at rest, a frontoparietal network for focused tasks, a salience network that notices what matters, and sensory and motor networks.',
   'The model shows the main hubs and a selection of long-range links on a see-through brain. Real connections number in the billions.'],
  rel:['hw_matter','hw_network']},
 hw_hubs:{how:['Hubs receive fibers from many regions and send fibers to many more.','They sit mainly along the midline and in the parietal and frontal association cortex, where many kinds of information meet.','The thalamus is a hub deep inside: almost every signal to the cortex passes through it.'],
  deep:['Hubs communicate strongly with each other, a “rich club” that carries a large share of all long-range traffic.','The hubs here are colored by the network they belong to, and sized by how many links they carry.'], rel:['hw_dmn','hw_fpn','hw_sal','hw_smn']},
 hw_arcs:{how:['Association fibers link regions on the same side. Here they take the color of the network they serve, or grey when they join two different networks.','Commissural fibers (gold) cross to the matching region on the other side through the corpus callosum.','Projection fibers (pink) connect the thalamus with the cortex.','The faint grey web on the surface shows the far more numerous short, local connections between neighbors.'],
  deep:['A signal travels about 10 centimeters across the brain in roughly 10 to 20 milliseconds along a myelinated tract.','The long links run beneath the surface, through the white matter, which is why the model draws them inside the see-through brain.'], rel:['hw_white','hw_hubs']},
 hw_dmn:{how:['Its hubs are among the most richly connected in the brain and sit along the midline, where many kinds of information meet.','It rises when attention turns inward and falls when attention turns outward.','The hippocampus feeds it memories, which it reassembles into recollections and plans.'],
  deep:['Tap the network to see only its hubs and links. The posterior cingulate is its busiest hub and one of the most energy-hungry spots in the brain.'], rel:['hw_hubs','hw_fpn']},
 hw_fpn:{how:['Frontal and parietal hubs exchange signals through the superior longitudinal fasciculus.','It holds a goal in working memory and biases sensory areas toward what fits the goal.','It adapts moment by moment, which is why it is sometimes called the central executive.'],
  deep:['A related dorsal attention network, with the frontal eye fields and intraparietal sulcus, aims attention in space, while a ventral network interrupts it when something unexpected appears.'], rel:['hw_dmn','hw_sal']},
 hw_sal:{how:['The anterior insula receives signals about the body’s inner state and about sights and sounds.','With the anterior cingulate, it rates how important they are.','When something matters, it signals the attention network to engage and the default mode network to stand down.'],
  deep:['The salience network contains large spindle-shaped von Economo neurons, found in only a few brain regions, which may speed its long-range signals.'], rel:['hw_fpn','hw_dmn']},
 hw_smn:{how:['Sensory signals arrive through the thalamus and are processed in primary areas first.','Motor commands leave the motor cortex for the brainstem and spinal cord.','Left and right strips stay coordinated through the corpus callosum, which is why the two hands can work together.'],
  deep:['Visual information leaves V1 in two streams: a lower one toward the temporal lobe for recognizing things, and an upper one toward the parietal lobe for acting on them.'], rel:['hw_dmn','hw_arcs']},
 hw_sync:{how:['Inhibitory interneurons pace local groups of neurons, producing rhythms.','When two regions share a rhythm, each sends its signals in the brief window when the other is most receptive.','Slower rhythms coordinate large networks; faster rhythms coordinate local groups.'],
  deep:['When this part is selected, the hubs pulse together to show regions locked into one rhythm.','Rhythms are named by frequency: delta (under 4 Hz) in deep sleep, theta (4–8 Hz) in memory tasks, alpha (8–12 Hz) in relaxed wakefulness, beta (12–30 Hz) in active thinking, and gamma (over 30 Hz) in focused attention.'],
  with:['hw_hubs','hw_arcs'], rel:['hw_hubs','hw_arcs']}
};
var HW_VERSE={hw_neuron:['“My substance was not hid from thee, when I was made in secret, and curiously wrought in the lowest parts of the earth.”','Psalm 139:15 (KJV)'],
 hw_network:['“For as the body is one, and hath many members, and all the members of that one body, being many, are one body: so also is Christ.”','1 Corinthians 12:12 (KJV)'],
 hw_matter:['“And he is before all things, and by him all things consist.”','Colossians 1:17 (KJV)'],
 hw_connectome:['“How precious also are thy thoughts unto me, O God! how great is the sum of them!”','Psalm 139:17 (KJV)']};
var HW_IDS=REGIONS.filter(function(r){ return r.mode==='hw'; }).map(function(r){ return r.id; });
var HW_OVER={neuron:'hw_neuron',dendrites:'hw_network',matter:'hw_matter',network:'hw_connectome'}, HW_OVERS=['hw_neuron','hw_network','hw_matter','hw_connectome'];
var PRIORITY_HW=HW_IDS.filter(function(id){ return HW_OVERS.indexOf(id)<0; }).concat(HW_OVERS);
var hwHubMats=null, hwT=0, hView='neuron', hwBuilt=false, hwNeu=new THREE.Group(), hwDen=new THREE.Group(), hwMat=new THREE.Group(), hwNet=new THREE.Group(), HW_G={neuron:hwNeu,dendrites:hwDen,matter:hwMat,network:hwNet};
var hwPick={neuron:[],dendrites:[],matter:[],network:[]}, hwPaths=[], hwStn=[], hwAnch={neuron:{},dendrites:{},matter:{},network:{}}, hwXrayBefore=false;
var HW_C={neuron:new THREE.Vector3(-0.45,0.2,0),dendrites:new THREE.Vector3(0.8,0,0),matter:new THREE.Vector3(0.5,-0.05,0),network:BRAIN_C};
var HW_DEF={neuron:{az:90*Math.PI/180,el:12*Math.PI/180},dendrites:{az:90*Math.PI/180,el:15*Math.PI/180},matter:{az:90*Math.PI/180,el:10*Math.PI/180},network:{az:40*Math.PI/180,el:22*Math.PI/180}};
var HW_FIT={neuron:1.75,dendrites:1.55,matter:1.28,network:1.05}, HW_PW={neuron:6.6,dendrites:5.6,matter:4.8,network:2.2};
hwNeu.visible=hwDen.visible=hwMat.visible=hwNet.visible=false; scene.add(hwNeu); scene.add(hwDen); scene.add(hwMat); scene.add(hwNet);
function isHW(id){ return !!(id && R[id] && R[id].mode==='hw'); }
function hwSel(){ return (isHW(selected) && HW_OVERS.indexOf(selected)<0)?selected:null; }
function buildHW(){
  if(hwBuilt) return; hwBuilt=true;
  function V(a){ return a.isVector3?a.clone():new THREE.Vector3(a[0],a[1],a[2]); }
  var rnd=(function(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })(7731);
  function rr(a,b){ return a+(b-a)*rnd(); }
  function tmat(c,o?){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.5,metalness:0},o||{})); }
  function hreg(id,m,view,o){
    o=o||{};
    m.userData={region:id,hw:true,view:view,net:o.net||null,kind:o.kind||'part',pri:o.pri||2,vol:!!o.vol,box:o.parent?1:0,tex:m.userData.tex||null,spd:m.userData.spd||0.8,grp:HW_G[view],
      base:[m.material.color.r,m.material.color.g,m.material.color.b],op0:m.material.opacity,glow:(m.material.emissive.r+m.material.emissive.g+m.material.emissive.b>0)?m.material.emissiveIntensity:0};
    m.material.emissiveIntensity=1;
    if(o.kind==='path') hwPaths.push(m);
    if(o.ro) m.renderOrder=o.ro;
    R[id].meshes.push(m); (o.parent||HW_G[view]).add(m);
    if(!o.nopick) hwPick[view].push(m);
    return m;
  }
  var buckets={}, order=[];
  function put(id,view,key,mesh,o){ var k=id+'|'+view+'|'+key; if(!buckets[k]){ buckets[k]={id:id,view:view,list:[],o:o||{}}; order.push(k); } buckets[k].list.push(mesh); return mesh; }
  function flush(){
    order.forEach(function(k){
      var b=buckets[k], L=b.list, first=L[0], m=first;
      if(L.length>1){
        var mat=first.material, tex=null;
        if(first.userData.tex){ tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; mat=mat.clone(); mat.emissiveMap=tex; }
        m=new THREE.Mesh(mergeMeshes(L),mat); m.userData.tex=tex; m.userData.spd=first.userData.spd; m.renderOrder=first.renderOrder;
        if(first.userData.spd==null) m.userData.spd=0.8;
        L.forEach(function(o){ o.geometry.dispose(); });
      }
      hreg(b.id,m,b.view,b.o);
    });
    buckets={}; order=[];
  }
  function mesh(geo,mat,p,s?){ var m=new THREE.Mesh(geo,mat); if(p) m.position.set(p[0],p[1],p[2]); if(s) m.scale.set(s[0],s[1],s[2]); return m; }
  function curveOf(pts){ return new THREE.CatmullRomCurve3(pts.map(V),false,'centripetal'); }
  function tube(pts,r,mat,rad?){ var c=curveOf(pts); return new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(6,Math.round(c.getLength()*40)),r,rad||7,false),mat); }
  var UP=new THREE.Vector3(0,1,0);
  function cyl(a,b,r1,r2,mat,rad?){ var A=V(a), B=V(b), d=B.clone().sub(A), L=d.length(); var m=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,L,rad||7,1),mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP,d.normalize()); return m; }
  function pulseMesh(pts,r,col,step,spd?){
    var c=curveOf(pts), L=c.getLength(), tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping;
    tex.repeat.set(Math.max(1,Math.round(L/(step||0.16))),1); tex.offset.x=rnd();
    var m=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(10,Math.round(L*55)),r,7,false),tmat(col,{emissive:col,emissiveMap:tex,roughness:0.4}));
    m.userData.tex=tex; m.userData.spd=spd||0.8; return m;
  }
  function stations(id,view,list){ list.forEach(function(st){
    var el=document.createElement('div'); el.className='label stn'; el.style.setProperty('--c',R[id].color); el.innerHTML='<i class="dot"></i>'; el.appendChild(document.createTextNode(st[0]));
    labelsEl.appendChild(el); hwStn.push({el:el,p:V(st[1]),n:st[2]?V(st[2]).normalize():null,id:id,view:view}); }); }
  function anch(view,id,p,n?){ hwAnch[view][id]={p:V(p),n:n?V(n).normalize():null}; }
  function edges(geo,col,p,parent,op?){ var e=new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:col,transparent:true,opacity:op||0.55})); e.position.set(p[0],p[1],p[2]); (parent||hwNeu).add(e); return e; }
  function sphereBumps(r,seg,fn){ var g=new THREE.SphereGeometry(r,seg,Math.round(seg*0.7)), p=g.attributes.position, v=new THREE.Vector3(); for(var i=0;i<p.count;i++){ v.set(p.getX(i),p.getY(i),p.getZ(i)); var k=fn(v.clone().normalize()); p.setXYZ(i,v.x*k,v.y*k,v.z*k); } g.computeVertexNormals(); return g; }
  // a branching tree of tapered cylinders; calls onSeg(a,b,r,depth) for every segment
  function tree(root,dirs,len,r0,depth,mat,id,view,key,parent,spines,spineMat,spineId,bend){
    bend=bend||0.45;
    dirs.forEach(function(d0){
      (function br(p,d,L,r,dep){
        var dir=V(d).normalize(), e=V(p).add(dir.clone().multiplyScalar(L)), r2=r*0.78;
        put(id,view,key,cyl(p,e,r,r2,mat),{pri:3,parent:parent});
        if(spines && dep<=spines.maxDepth){ var n=Math.round(L*spines.per); for(var s=0;s<n;s++){ var t=rr(0.1,0.9), q=V(p).lerp(e,t), a=rnd()*6.283, side=new THREE.Vector3(Math.cos(a),0,Math.sin(a)); if(Math.abs(dir.y)<0.7){ side.crossVectors(dir,UP).normalize().applyAxisAngle(dir,a); } var L2=spines.len*rr(0.8,1.3), q2=q.clone().add(side.clone().multiplyScalar(L2));
          put(spineId,view,key+'s',cyl(q,q2,spines.r,spines.r,spineMat,5),{pri:3,parent:parent}); put(spineId,view,key+'s',mesh(new THREE.SphereGeometry(spines.head*rr(0.8,1.25),7,5),spineMat,[q2.x,q2.y,q2.z]),{pri:3,parent:parent}); } }
        if(dep<=0) return;
        var ax=new THREE.Vector3(rr(-1,1),rr(-1,1),rr(-1,1)).normalize(), kids=dep===depth?2:(rnd()<0.8?2:1);
        for(var k=0;k<kids;k++){ var nd=dir.clone().applyAxisAngle(ax,(k===0?1:-1)*rr(bend*0.6,bend)); br(e,nd,L*rr(0.68,0.85),r2,dep-1); }
      })(root,d0,len*rr(0.85,1.15),r0,depth);
    });
  }

  /* ---------------- 1. the neuron */
  var SOMA=[1.1,0,0], DD=[[0.6,0.75,0.2],[0.85,0.3,0.55],[0.9,-0.2,-0.6],[0.5,-0.85,0.25],[0.8,0.45,-0.55],[0.3,0.3,0.9]];
  var somaM=tmat(R.hw_soma.color,{transparent:true,opacity:0.86,roughness:0.45}), nucM=tmat(R.hw_nucleus.color,{roughness:0.35,emissive:R.hw_nucleus.color,emissiveIntensity:0.15});
  var somaG=sphereBumps(0.3,56,function(n){ var k=1; DD.forEach(function(d){ var dd=V(d).normalize(); k+=0.16*Math.exp(-Math.pow(Math.acos(Math.max(-1,Math.min(1,n.dot(dd))))/0.42,2)); }); k+=0.11*Math.exp(-Math.pow(Math.acos(Math.max(-1,Math.min(1,n.dot(new THREE.Vector3(-1,0,0)))))/0.4,2)); return k; });
  hreg('hw_soma',mesh(somaG,somaM,SOMA),'neuron',{pri:1,vol:true,ro:2});
  hreg('hw_nucleus',mesh(new THREE.SphereGeometry(0.14,28,20),nucM,[1.12,0.02,0.02]),'neuron',{pri:2});
  hreg('hw_nucleus',mesh(new THREE.SphereGeometry(0.045,14,10),tmat('#5b4bd6'),[1.16,0.05,0.07]),'neuron',{pri:2});
  var DM=tmat(R.hw_dendrite.color,{roughness:0.45}), SPM=tmat(R.hw_spine.color,{roughness:0.4,emissive:R.hw_spine.color,emissiveIntensity:0.12});
  DD.forEach(function(d){ var dd=V(d).normalize(), root=V(SOMA).add(dd.clone().multiplyScalar(0.3)); tree(root,[dd],0.42,0.06,4,DM,'hw_dendrite','neuron','d',null,{maxDepth:2,per:9,len:0.045,r:0.009,head:0.02},SPM,'hw_spine',0.5); });
  // dendrite input pulses (decorative, animate with signals)
  [[0.6,0.75,0.2],[0.9,-0.2,-0.6],[0.3,0.3,0.9]].forEach(function(d){ var dd=V(d).normalize(), a=V(SOMA).add(dd.clone().multiplyScalar(1.05)), b=V(SOMA).add(dd.clone().multiplyScalar(0.3)); put('hw_dendrite','neuron','p',pulseMesh([a,V(a).lerp(b,0.5),b],0.012,'#b8f2c4',0.2),{kind:'path',pri:2}); });
  // hillock and axon
  var HM=tmat(R.hw_hillock.color,{roughness:0.4,emissive:R.hw_hillock.color,emissiveIntensity:0.1});
  hreg('hw_hillock',cyl([0.84,0,0],[0.56,0,0],0.13,0.035,HM,14),'neuron',{pri:3});
  var AXP=[[0.56,0,0],[0.1,0.02,0.02],[-0.4,-0.02,0.03],[-0.9,0.0,0.0],[-1.4,-0.03,-0.02],[-1.85,-0.04,0.0],[-2.1,-0.05,0]];
  var axC=curveOf(AXP), axL=axC.getLength();
  function up(v,d){ return [v.x,v.y+d,v.z]; }
  var axon=pulseMesh(AXP,0.03,R.hw_axon.color,0.3,1.2); hreg('hw_axon',axon,'neuron',{kind:'path',pri:2});
  var MYM=tmat(R.hw_myelin.color,{roughness:0.55}), NDM=tmat(R.hw_node.color,{roughness:0.4,emissive:R.hw_node.color,emissiveIntensity:0.25}), nodes=[];
  var nSeg=6, gap=0.05/axL, t0=0.12;
  for(var i=0;i<nSeg;i++){
    var a=t0+i*(1-t0)/nSeg, b=a+(1-t0)/nSeg-gap; if(i===nSeg-1) b-=0.07;
    var sub: any=new THREE.Curve(); sub.getPoint=function(t,o){ return axC.getPointAt(this.a+(this.b-this.a)*t,o); }; sub.a=a; sub.b=b;
    var g=new THREE.TubeGeometry(sub,24,0.075,14,false); put('hw_myelin','neuron','m',new THREE.Mesh(g,MYM),{pri:2});
    [a,b].forEach(function(t){ var c=axC.getPointAt(t), e=mesh(new THREE.SphereGeometry(0.078,14,10),MYM,[c.x,c.y,c.z],[0.35,1,1]); put('hw_myelin','neuron','m',e,{pri:2}); });
    if(i<nSeg-1){ var cn=axC.getPointAt(b+gap/2); nodes.push(cn); var ring=mesh(new THREE.TorusGeometry(0.04,0.012,8,24),NDM,[cn.x,cn.y,cn.z]); ring.rotation.y=Math.PI/2; put('hw_node','neuron','n',ring,{pri:3}); }
  }
  // oligodendrocyte
  var GM=tmat(R.hw_glia.color,{roughness:0.45,emissive:R.hw_glia.color,emissiveIntensity:0.1}), GB=[-0.45,0.42,0.18];
  hreg('hw_glia',mesh(sphereBumps(0.09,24,function(n){ return 1+0.1*Math.sin(5*n.x+3*n.y); }),GM,GB),'neuron',{pri:3});
  [1,2].forEach(function(si){ var tm=axC.getPointAt(t0+(si+0.5)*(1-t0)/nSeg), top=[tm.x,tm.y+0.07,tm.z]; put('hw_glia','neuron','g',tube([GB,[(GB[0]+top[0])/2,GB[1]-0.05,(GB[2]+top[2])/2+0.08],top],0.02,GM),{pri:3}); put('hw_glia','neuron','g',tube([top,[top[0]+0.12,top[1]-0.01,top[2]],[top[0]+0.2,top[1]-0.02,top[2]]],0.016,GM),{pri:3}); });
  [[0.1,0.1,0.05],[-0.12,0.08,-0.06],[0.02,-0.05,0.1]].forEach(function(o){ put('hw_glia','neuron','g',tube([GB,[GB[0]+o[0]*1.5,GB[1]+o[1]*1.5,GB[2]+o[2]*1.5],[GB[0]+o[0]*3,GB[1]+o[1]*3,GB[2]+o[2]*3]],0.012,GM),{pri:3}); });
  // terminals and a target dendrite
  var TM=tmat(R.hw_terminal.color,{roughness:0.4,emissive:R.hw_terminal.color,emissiveIntensity:0.2}), END=axC.getPointAt(1), TGT=tmat('#aab4c8',{roughness:0.6});
  hwNeu.add(tube([[-2.48,-0.75,0.05],[-2.46,-0.3,0.0],[-2.45,0.1,-0.03],[-2.47,0.5,0.02],[-2.5,0.8,0.05]],0.055,TGT,10));
  var BOUT=[[-2.4,0.42,0.0],[-2.39,0.15,0.06],[-2.4,-0.12,-0.03],[-2.41,-0.4,0.04],[-2.38,-0.6,-0.02]];
  BOUT.forEach(function(bp){ put('hw_terminal','neuron','t',pulseMesh([[END.x,END.y,END.z],[END.x-0.12,(END.y+bp[1])/2,bp[2]*0.5],bp],0.016,R.hw_terminal.color,0.14),{kind:'path',pri:3}); put('hw_terminal','neuron','b',mesh(new THREE.SphereGeometry(0.05,14,10),TM,bp),{pri:3}); });
  // the synapse, enlarged
  var SC=[-1.55,1.15,0], SYB=new THREE.BoxGeometry(1.0,0.8,0.5);
  hreg('hw_synapse',mesh(SYB,tmat(R.hw_synapse.color,{transparent:true,opacity:0.07,depthWrite:false}),SC),'neuron',{pri:1,vol:true,ro:1}); edges(SYB,R.hw_synapse.color,SC,hwNeu);
  var PRE=tmat('#2ec4b6',{transparent:true,opacity:0.5,roughness:0.4,depthWrite:false}), POST=tmat('#7bd88f',{transparent:true,opacity:0.6,roughness:0.4,depthWrite:false});
  var preC=[SC[0]-0.2,SC[1]+0.08,SC[2]], postC=[SC[0]+0.24,SC[1]-0.08,SC[2]];
  hreg('hw_synapse',mesh(new THREE.SphereGeometry(1,32,22),PRE,preC,[0.3,0.25,0.25]),'neuron',{pri:1,vol:true,ro:3});
  hreg('hw_synapse',tube([[SC[0]-0.5,SC[1]+0.4,SC[2]],[SC[0]-0.38,SC[1]+0.25,SC[2]],preC],0.05,tmat('#2ec4b6',{roughness:0.45})),'neuron',{pri:2});
  hreg('hw_synapse',mesh(new THREE.SphereGeometry(1,32,22),POST,postC,[0.2,0.2,0.2]),'neuron',{pri:1,vol:true,ro:3});
  hreg('hw_synapse',tube([postC,[SC[0]+0.3,SC[1]-0.22,SC[2]],[SC[0]+0.36,SC[1]-0.4,SC[2]]],0.035,tmat('#7bd88f',{roughness:0.45})),'neuron',{pri:2});
  hreg('hw_synapse',tube([[SC[0]+0.15,SC[1]-0.4,SC[2]-0.2],[SC[0]+0.36,SC[1]-0.4,SC[2]],[SC[0]+0.5,SC[1]-0.42,SC[2]+0.1]],0.045,tmat('#7bd88f',{roughness:0.45})),'neuron',{pri:2});
  var mito=mesh(THREE.CapsuleGeometry?new THREE.CapsuleGeometry(0.03,0.08,4,10):new THREE.SphereGeometry(1,12,9).scale(0.035,0.07,0.035),tmat('#e03131',{roughness:0.4}),[preC[0]-0.12,preC[1]+0.08,preC[2]+0.05]); mito.rotation.z=0.6; hreg('hw_synapse',mito,'neuron',{pri:2});
  var VM=tmat(R.hw_vesicles.color,{roughness:0.35,emissive:R.hw_vesicles.color,emissiveIntensity:0.2});
  for(var vi=0;vi<16;vi++){ var u=rr(-1,1), a2=rnd()*6.283, q=Math.sqrt(1-u*u)*rr(0.2,0.75); var vp=[preC[0]+q*Math.cos(a2)*0.3*0.9+0.06,preC[1]+u*0.25*0.7,preC[2]+q*Math.sin(a2)*0.25*0.8]; put('hw_vesicles','neuron','v',mesh(new THREE.SphereGeometry(0.024,10,8),VM,vp),{pri:3}); }
  [[0.26,0.04,0.02],[0.27,-0.04,-0.03],[0.265,0.0,0.07]].forEach(function(o){ put('hw_vesicles','neuron','v',mesh(new THREE.SphereGeometry(0.024,10,8),VM,[preC[0]+o[0],preC[1]+o[1],preC[2]+o[2]]),{pri:3}); });
  for(var ti=0;ti<14;ti++) put('hw_vesicles','neuron','v',mesh(new THREE.SphereGeometry(0.008,6,5),VM,[preC[0]+0.3+rr(0.0,0.07),preC[1]+rr(-0.12,0.1),preC[2]+rr(-0.1,0.1)]),{pri:3});
  var RM=tmat(R.hw_receptors.color,{roughness:0.35,emissive:R.hw_receptors.color,emissiveIntensity:0.2});
  for(var ri=0;ri<8;ri++){ var ang=rr(-0.9,0.9), ph=rr(-0.9,0.9), nx=-Math.cos(ang)*Math.cos(ph), ny=Math.sin(ph), nz=Math.sin(ang)*Math.cos(ph); var base=[postC[0]+nx*0.2,postC[1]+ny*0.2,postC[2]+nz*0.2]; put('hw_receptors','neuron','r',cyl(base,[base[0]+nx*0.05,base[1]+ny*0.05,base[2]+nz*0.05],0.014,0.014,RM,6),{pri:3}); }
  hreg('hw_receptors',mesh(new THREE.SphereGeometry(1,20,14),tmat('#1b9c85',{roughness:0.4}),[postC[0]-0.17,postC[1]-0.03,postC[2]],[0.03,0.11,0.11]),'neuron',{pri:2});   // postsynaptic density
  // magnifier line from the real terminal to the inset
  (function(){ var sp=V(BOUT[1]), lm=new THREE.LineBasicMaterial({color:'#8fa3c8',transparent:true,opacity:0.5}), lp=[];
    [[-0.5,0.4,0.25],[-0.5,-0.4,0.25]].forEach(function(c){ lp.push(sp.x,sp.y,sp.z,SC[0]+c[0],SC[1]+c[1],SC[2]+c[2]); });
    var lg=new THREE.BufferGeometry(); lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3)); hwNeu.add(new THREE.LineSegments(lg,lm)); })();
  flush();
  anch('neuron','hw_neuron',[1.1,0.32,0]); anch('neuron','hw_soma',[1.12,-0.3,0.12]); anch('neuron','hw_nucleus',[1.12,0.02,0.16]);
  anch('neuron','hw_dendrite',V(SOMA).add(V(DD[1]).normalize().multiplyScalar(0.9))); anch('neuron','hw_spine',V(SOMA).add(V(DD[0]).normalize().multiplyScalar(1.1)));
  anch('neuron','hw_hillock',[0.7,0.08,0]); anch('neuron','hw_axon',up(axC.getPointAt(0.06),0.12)); anch('neuron','hw_myelin',up(axC.getPointAt(0.5),-0.1)); anch('neuron','hw_node',up(nodes[1],0.1));
  anch('neuron','hw_glia',GB); anch('neuron','hw_terminal',BOUT[0]); anch('neuron','hw_synapse',[SC[0],SC[1]+0.4,SC[2]]); anch('neuron','hw_vesicles',[preC[0],preC[1]+0.26,preC[2]]); anch('neuron','hw_receptors',[postC[0],postC[1]-0.22,postC[2]]);
  anch('neuron','hw_potential',[nodes[2].x,nodes[2].y+0.52,nodes[2].z]);
  stations('hw_soma','neuron',[['Nucleus',[1.12,0.02,0.14]],['Protein-making machinery',[1.0,-0.2,0.2]],['Mitochondria: energy',[1.25,-0.15,-0.15]]]);
  stations('hw_dendrite','neuron',[['Primary dendrite',V(SOMA).add(V(DD[3]).normalize().multiplyScalar(0.45))],['Branches',V(SOMA).add(V(DD[2]).normalize().multiplyScalar(0.95))],['Signals flow toward the cell body',V(SOMA).add(V(DD[0]).normalize().multiplyScalar(0.6))]]);
  stations('hw_axon','neuron',[['Initial segment',[0.5,0.14,0]],['Myelinated axon',up(axC.getPointAt(0.45),-0.15)],['Branches at the end',[END.x-0.1,END.y+0.1,END.z]]]);
  stations('hw_myelin','neuron',[['Myelin segment (internode)',up(axC.getPointAt(0.3),-0.15)],['Node of Ranvier',up(nodes[0],0.14)],['Made by an oligodendrocyte',[GB[0],GB[1]+0.1,GB[2]]]]);
  stations('hw_node','neuron',nodes.map(function(n,i){ return [i===0?'Bare gap, 1 µm wide':(i===2?'Sodium channels renew the pulse':'Node'),[n.x,n.y+(i%2?-0.14:0.14),n.z]]; }));
  stations('hw_glia','neuron',[['Oligodendrocyte body',[GB[0],GB[1]+0.1,GB[2]]],['Arms wrap the axon',[GB[0]-0.2,GB[1]-0.25,GB[2]]]]);
  stations('hw_terminal','neuron',[['Bouton',BOUT[0]],['Target dendrite (another neuron)',[-2.47,0.7,0.05]],['Axon branches',[END.x-0.12,END.y-0.3,END.z]]]);
  stations('hw_synapse','neuron',[['Sending terminal (presynaptic)',[preC[0],preC[1]+0.28,preC[2]]],['Synaptic cleft: 20–40 nm',[SC[0]+0.05,SC[1]-0.2,SC[2]]],['Receiving spine (postsynaptic)',[postC[0],postC[1]-0.24,postC[2]]],['Mitochondrion',[preC[0]-0.2,preC[1]+0.14,preC[2]]]]);
  stations('hw_vesicles','neuron',[['Vesicles full of messenger',[preC[0]-0.05,preC[1]+0.1,preC[2]]],['Docked at the active zone',[preC[0]+0.27,preC[1]+0.08,preC[2]]],['Messenger crossing the gap',[preC[0]+0.34,preC[1]-0.12,preC[2]]]]);
  stations('hw_receptors','neuron',[['Receptors catch the messenger',[postC[0]-0.2,postC[1]+0.1,postC[2]]],['Postsynaptic density',[postC[0]-0.17,postC[1]-0.14,postC[2]]]]);
  stations('hw_potential','neuron',[['1. Inputs add up at the hillock',[0.7,0.16,0]],['2. Threshold −55 mV: sodium rushes in',[0.25,-0.16,0]],['3. Peak about +30 mV',up(nodes[0],0.34)],['4. Potassium flows out: reset',up(nodes[1],-0.34)],['5. Leaps from node to node',up(nodes[3],0.16)],['6. Reaches the terminals',[END.x,END.y-0.16,END.z]]]);

  /* ---------------- 2. dendrites at work: a small network */
  var NETM=tmat('#9fb3d1',{roughness:0.5}), NETAX=R.hw_network.color, TREEM=tmat(R.hw_tree.color,{roughness:0.45}), EXM=tmat('#2ec4b6',{roughness:0.4,emissive:'#2ec4b6',emissiveIntensity:0.3}), INM=tmat('#ef476f',{roughness:0.4,emissive:'#ef476f',emissiveIntensity:0.3});
  var HERO=[0,0,0], heroDirs=[[0,1,0],[0.8,0.5,0.3],[-0.8,0.45,-0.3],[0.6,-0.5,0.5],[-0.65,-0.55,-0.4],[0.1,-0.3,-0.9]];
  hreg('hw_tree',mesh(sphereBumps(0.17,40,function(n){ var k=1; heroDirs.forEach(function(d){ k+=0.15*Math.exp(-Math.pow(Math.acos(Math.max(-1,Math.min(1,n.dot(V(d).normalize()))))/0.4,2)); }); return k; }),TREEM,HERO),'dendrites',{pri:3});
  heroDirs.forEach(function(d,i){ var dd=V(d).normalize(), root=V(HERO).add(dd.clone().multiplyScalar(0.17)); tree(root,[dd],i===0?0.42:0.3,0.04,i===0?4:3,TREEM,'hw_tree','dendrites','t',null,{maxDepth:2,per:5,len:0.03,r:0.006,head:0.014},tmat('#b8f2c4'),'hw_tree',0.5); });
  var heroAx=[[0,-0.17,0],[0.05,-0.6,0.05],[0.3,-1.0,0.1],[0.9,-1.25,0.1],[1.45,-1.3,0.05]];
  put('hw_tree','dendrites','ax',pulseMesh(heroAx,0.02,R.hw_tree.color,0.22,1.0),{kind:'path',pri:2});
  [[1.5,-1.22,0.1],[1.52,-1.38,0.0]].forEach(function(bp){ put('hw_tree','dendrites','ax',mesh(new THREE.SphereGeometry(0.035,10,8),TREEM,bp),{pri:2}); });
  var OTH=[[-1.3,0.7,-0.3],[-1.1,-0.6,0.4],[0.9,0.95,0.4],[1.2,0.1,-0.5],[-0.3,1.35,0.3]], inputs=[];
  OTH.forEach(function(c,i){
    hreg('hw_network',mesh(sphereBumps(0.11,24,function(n){ return 1+0.08*Math.sin(4*n.x+5*n.z); }),NETM,c),'dendrites',{pri:3});
    var away=V(c).sub(V(HERO)).normalize(), dirs=[]; for(var k=0;k<3;k++){ dirs.push(away.clone().applyAxisAngle(new THREE.Vector3(rr(-1,1),rr(-1,1),rr(-1,1)).normalize(),rr(0.4,1.1))); }
    tree(V(c).add(away.clone().multiplyScalar(0.1)),dirs,0.22,0.025,2,NETM,'hw_network','dendrites','n'+i,null,null,null,null,0.5);
    var inh=(i===1||i===3), tgtDir=V(heroDirs[(i*2+1)%heroDirs.length]).normalize(), tgt=V(HERO).add(tgtDir.multiplyScalar(inh?0.22:rr(0.45,0.7)));
    var mid=V(c).lerp(tgt,0.5); mid.y+=rr(-0.15,0.15); mid.z+=rr(-0.2,0.2);
    put('hw_network','dendrites','p',pulseMesh([V(c).add(V(HERO).sub(V(c)).normalize().multiplyScalar(0.1)),mid,tgt],0.016,inh?'#ef476f':NETAX,0.2,inh?0.7:0.9),{kind:'path',pri:2});
    put('hw_inputs','dendrites','b',mesh(new THREE.SphereGeometry(0.04,12,9),inh?INM:EXM,[tgt.x,tgt.y,tgt.z]),{pri:3}); inputs.push({p:tgt,inh:inh});
  });
  // plasticity inset: a weak and a strengthened synapse
  var LC=[2.0,0.95,0], LB=new THREE.BoxGeometry(1.1,0.7,0.45);
  hreg('hw_ltp',mesh(LB,tmat(R.hw_ltp.color,{transparent:true,opacity:0.06,depthWrite:false}),LC),'dendrites',{pri:1,vol:true,ro:1}); edges(LB,R.hw_ltp.color,LC,hwDen);
  hreg('hw_ltp',tube([[LC[0]-0.55,LC[1]-0.22,0],[LC[0],LC[1]-0.24,0],[LC[0]+0.55,LC[1]-0.22,0]],0.05,tmat('#7bd88f',{roughness:0.45}),10),'dendrites',{pri:2});
  [[-0.28,0.6],[0.28,1.6]].forEach(function(q){ var s=q[1], x=LC[0]+q[0], neck=[x,LC[1]-0.18,0], head=[x,LC[1]+0.02+0.05*s,0];
    put('hw_ltp','dendrites','sp',cyl(neck,head,0.012*s,0.012*s,tmat('#7bd88f'),6),{pri:3}); put('hw_ltp','dendrites','sp',mesh(new THREE.SphereGeometry(0.05*s,16,12),tmat('#80ed99',{roughness:0.4}),head),{pri:3});
    var n=Math.round(2+3*s); for(var k=0;k<n;k++){ var a=-0.9+1.8*(k+0.5)/n, bx=head[0]+Math.sin(a)*0.05*s, by=head[1]+Math.cos(a)*0.05*s; put('hw_ltp','dendrites','sp',cyl([bx,by,0],[bx+Math.sin(a)*0.03,by+Math.cos(a)*0.03,0],0.008,0.008,RM,5),{pri:3}); }
    var bout=[head[0],head[1]+0.05*s+0.03+0.07*s,0]; put('hw_ltp','dendrites','sp',mesh(new THREE.SphereGeometry(0.07*s,16,12),tmat(q[0]<0?'#9fb3d1':'#2ec4b6',{roughness:0.4,emissive:q[0]<0?'#000000':'#2ec4b6',emissiveIntensity:0.25}),bout),{pri:3});
    put('hw_ltp','dendrites','p',pulseMesh([[bout[0]+0.25,LC[1]+0.33,0],[bout[0]+0.1,bout[1]+0.08,0],bout],0.012+0.006*s,q[0]<0?'#9fb3d1':'#2ec4b6',0.15,q[0]<0?0.4:1.3),{kind:'path',pri:3});
    var m=Math.round(3*s); for(var v=0;v<m;v++) put('hw_ltp','dendrites','sp',mesh(new THREE.SphereGeometry(0.012,6,5),VM,[bout[0]+rr(-0.04,0.04)*s,bout[1]-0.02-rr(0,0.03)*s,rr(-0.03,0.03)]),{pri:3});
  });
  // growth and pruning inset: three ages
  var GRM=tmat(R.hw_grow.color,{roughness:0.45}), GRS=tmat('#bde0fe');
  [[1.45,2,3,0.22,2],[2.05,6,4,0.26,7],[2.65,5,3,0.3,3]].forEach(function(g,i){ var c=[g[0],-0.75,0], dirs=[]; for(var k=0;k<g[1];k++){ var a=k/g[1]*6.283+0.4; dirs.push([Math.cos(a)*0.8,Math.sin(a),Math.sin(a*2)*0.4]); }
    put('hw_grow','dendrites','gc',mesh(new THREE.SphereGeometry(0.07+0.01*i,16,12),GRM,c),{pri:3});
    tree(c,dirs,g[3]*0.5,0.02+0.004*i,g[2],GRM,'hw_grow','dendrites','g'+i,null,{maxDepth:1,per:g[4],len:0.02,r:0.004,head:0.009},GRS,'hw_grow',0.55); });
  flush();
  anch('dendrites','hw_network',[-1.3,0.95,-0.3]); anch('dendrites','hw_tree',[0.15,0.75,0]); anch('dendrites','hw_inputs',inputs[2].p); anch('dendrites','hw_sum',[0.2,-0.1,0]);
  anch('dendrites','hw_ltp',[LC[0],LC[1]+0.35,0]); anch('dendrites','hw_grow',[2.05,-0.3,0]);
  stations('hw_network','dendrites',[['Sending neurons',[-1.3,0.9,-0.3]],['Receiving neuron',[0.2,0.45,0]],['Output to the next cell',[1.5,-1.1,0.1]]]);
  stations('hw_tree','dendrites',[['Apical dendrite',[0.05,0.9,0]],['Basal dendrites',[0.75,-0.45,0.45]],['Axon',[0.4,-1.05,0.1]]]);
  stations('hw_inputs','dendrites',inputs.map(function(q,i){ return [q.inh?'Inhibitory (−)':'Excitatory (+)',q.p]; }));
  stations('hw_sum','dendrites',[['Inputs arrive on the branches',[0.6,0.5,0.3]],['Signals add up on the way in',[0.3,0.3,0.1]],['Sum read at the axon hillock',[0.02,-0.2,0]],['Fires if the sum crosses threshold',[0.2,-0.9,0.1]]]);
  stations('hw_ltp','dendrites',[['Weak synapse: thin spine, few receptors',[LC[0]-0.28,LC[1]+0.3,0]],['Strong synapse: large spine, more receptors',[LC[0]+0.28,LC[1]+0.38,0]],['Shared dendrite',[LC[0],LC[1]-0.3,0]]]);
  stations('hw_grow','dendrites',[['Newborn: few branches',[1.45,-1.1,0]],['Age 2–3: densest',[2.05,-1.15,0]],['Adult: pruned and refined',[2.65,-1.1,0]]]);

  /* ---------------- 3. grey and white matter: a coronal slice, a micro block and a speed demo */
  function outline(s,inset){ var pts=[], N=200, cx=s*0.34, cy=0.15, rx=0.5, ry=0.62;
    for(var i=0;i<N;i++){ var th=Math.PI/2-i/N*2*Math.PI, r=1-0.13*Math.pow(0.5+0.5*Math.sin(7*th+0.6),3)*(0.6+0.4*Math.cos(th));
      r+=0.07*Math.exp(-Math.pow((th+0.75)/0.3,2)); r-=0.2*Math.exp(-Math.pow((th+0.22)/0.07,2)); r-=inset;
      var x=cx+s*rx*r*Math.cos(th), y=cy+ry*r*Math.sin(th)*(Math.sin(th)<0?0.72:1);
      if(s*x<0.04+inset*0.6) x=s*(0.04+inset*0.6); pts.push(new THREE.Vector2(x,y)); }
    return pts; }
  function extrude(shape,depth,mat,ro?){ var g=new THREE.ExtrudeGeometry(shape,{depth:depth,bevelEnabled:false}); g.translate(0,0,-depth/2); var m=new THREE.Mesh(g,mat); if(ro) m.renderOrder=ro; return m; }
  function ell(cx,cy,rx,ry,rot){ var sh=new THREE.Shape(); sh.absellipse(cx,cy,rx,ry,0,Math.PI*2,false,rot||0); return sh; }
  var GREY=tmat('#b06f6a',{roughness:0.8}), WHITE=tmat('#f4ecdf',{roughness:0.6}), DEEP=tmat('#8f7ad8',{roughness:0.55}), CSF=tmat('#5aa9e6',{roughness:0.3,emissive:'#1d4e89',emissiveIntensity:0.2});
  [1,-1].forEach(function(s){
    var outer=new THREE.Shape(outline(s,0)), inner=new THREE.Path(outline(s,0.11)); outer.holes.push(inner);
    hreg('hw_grey',extrude(outer,0.14,GREY),'matter',{pri:2});
    hreg('hw_white',extrude(new THREE.Shape(outline(s,0.11)),0.14,WHITE),'matter',{pri:2});
    hreg('hw_matter',extrude(ell(s*0.15,0.33,0.085,0.045,s*-0.35),0.165,CSF),'matter',{pri:2,nopick:true});       // lateral ventricle
    [[0.2,0.37,0.055,0.045],[0.31,0.1,0.065,0.14],[0.235,0.08,0.04,0.09],[0.13,0.12,0.1,0.1]].forEach(function(e: any){ hreg('hw_deep',extrude(ell(s*e[0],e[1],e[2],e[3],0),0.16,DEEP),'matter',{pri:3}); });
  });
  (function(){ var cc=new THREE.Shape(); cc.moveTo(-0.3,0.43); cc.quadraticCurveTo(0,0.47,0.3,0.43); cc.lineTo(0.3,0.5); cc.quadraticCurveTo(0,0.55,-0.3,0.5); cc.closePath(); hreg('hw_white',extrude(cc,0.15,WHITE),'matter',{pri:3}); })();
  hreg('hw_matter',extrude(ell(0,0.1,0.02,0.09,0),0.165,CSF),'matter',{pri:2,nopick:true});                                   // third ventricle
  hreg('hw_deep',extrude(ell(0,-0.06,0.08,0.05,0),0.15,tmat('#c9a0dc',{roughness:0.6})),'matter',{pri:3});                  // hypothalamus
  (function(){ var st=new THREE.Shape(); st.moveTo(-0.15,-0.08); st.lineTo(0.15,-0.08); st.lineTo(0.11,-0.75); st.lineTo(-0.11,-0.75); st.closePath(); var m=extrude(st,0.12,tmat('#c9b8a6',{roughness:0.65})); m.position.z=-0.01; hwMat.add(m); })();
  // micro block: grey (left) and white (right)
  var BC=[1.62,0.42,0], BG=new THREE.BoxGeometry(0.9,0.9,0.6);
  hreg('hw_block',mesh(BG,tmat(R.hw_block.color,{transparent:true,opacity:0.06,depthWrite:false}),BC),'matter',{pri:1,vol:true,ro:1}); edges(BG,R.hw_block.color,BC,hwMat);
  hreg('hw_block',mesh(new THREE.BoxGeometry(0.45,0.9,0.6),tmat(R.hw_grey.color,{transparent:true,opacity:0.18,depthWrite:false}),[BC[0]-0.225,BC[1],BC[2]]),'matter',{pri:1,vol:true,ro:1,nopick:true});
  var CB=tmat('#e8b4b8',{roughness:0.5}), CAP=tmat('#e03131',{roughness:0.4});
  for(var ci=0;ci<14;ci++){ var cp=[BC[0]-0.45+rr(0.08,0.37),BC[1]+rr(-0.4,0.4),BC[2]+rr(-0.25,0.25)]; put('hw_block','matter','cb',mesh(new THREE.SphereGeometry(0.032,10,8),CB,cp),{pri:3});
    for(var dk=0;dk<3;dk++){ var a=rnd()*6.283, u=rr(-0.8,0.8), L=rr(0.08,0.16); put('hw_block','matter','cb',cyl(cp,[cp[0]+Math.cos(a)*L*0.6,cp[1]+u*L,cp[2]+Math.sin(a)*L*0.6],0.007,0.004,CB,5),{pri:3}); } }
  for(var ui=0;ui<10;ui++){ var y=rr(-0.4,0.4), z=rr(-0.25,0.25); put('hw_block','matter','ua',tube([[BC[0]-0.45,BC[1]+y,BC[2]+z],[BC[0]-0.3,BC[1]+y+rr(-0.1,0.1),BC[2]+z+rr(-0.08,0.08)],[BC[0]-0.1,BC[1]+y+rr(-0.1,0.1),BC[2]+z]],0.005,tmat('#f1d3d6'),5),{pri:3}); }
  put('hw_block','matter','cap',tube([[BC[0]-0.4,BC[1]-0.45,BC[2]+0.2],[BC[0]-0.3,BC[1]-0.1,BC[2]+0.1],[BC[0]-0.2,BC[1]+0.2,BC[2]-0.05],[BC[0]-0.05,BC[1]+0.45,BC[2]-0.1]],0.02,CAP,8),{pri:3});
  for(var wi=0;wi<12;wi++){ var yy=BC[1]-0.38+0.076*wi, zz=BC[2]+(wi%2?0.14:-0.14)+rr(-0.06,0.06);
    put('hw_block','matter','wa',tube([[BC[0]+0.02,yy,zz],[BC[0]+0.25,yy+rr(-0.02,0.02),zz],[BC[0]+0.45,yy,zz]],0.028,WHITE,8),{pri:3});
    put('hw_block','matter','wc',tube([[BC[0]+0.02,yy,zz],[BC[0]+0.45,yy,zz]],0.01,tmat(R.hw_axon.color),5),{pri:3}); }
  // speed demo
  var SD=[1.62,-0.72,0];
  put('hw_speed','matter','slow',pulseMesh([[SD[0]-0.7,SD[1]+0.18,0],[SD[0],SD[1]+0.18,0],[SD[0]+0.7,SD[1]+0.18,0]],0.018,'#ff9f43',0.35,0.3),{kind:'path',pri:3});
  var fast=pulseMesh([[SD[0]-0.7,SD[1]-0.18,0],[SD[0],SD[1]-0.18,0],[SD[0]+0.7,SD[1]-0.18,0]],0.022,R.hw_axon.color,0.47,2.6); put('hw_speed','matter','fast',fast,{kind:'path',pri:3});
  for(var mi=0;mi<4;mi++){ var x0=SD[0]-0.66+mi*0.35; put('hw_speed','matter','my',tube([[x0,SD[1]-0.18,0],[x0+0.27,SD[1]-0.18,0]],0.05,MYM,12),{pri:3}); if(mi<3) put('hw_speed','matter','nd',mesh(new THREE.TorusGeometry(0.03,0.009,6,20),NDM,[x0+0.31,SD[1]-0.18,0]),{pri:3}); }
  flush();
  R.hw_speed.meshes.forEach(function(m){ if(m.userData.tex && m.material.emissiveMap) m.material.emissiveMap.repeat.x=Math.max(1,Math.round(1.4/(m.userData.spd>1?0.47:0.35))); });
  anch('matter','hw_matter',[0,0.86,0.08]); anch('matter','hw_grey',[-0.62,0.35,0.08]); anch('matter','hw_white',[0.3,0.25,0.08]); anch('matter','hw_deep',[0.3,0.1,0.09]);
  anch('matter','hw_block',[BC[0],BC[1]+0.46,BC[2]+0.3]); anch('matter','hw_speed',[SD[0],SD[1]+0.4,0]); anch('matter','hw_mind',[0,-0.45,0.08]);
  stations('hw_matter','matter',[['Grey matter: cortex ribbon',[-0.7,0.4,0.08]],['White matter',[0.3,0.3,0.08]],['Corpus callosum',[0,0.5,0.09]],['Lateral ventricle',[-0.15,0.33,0.1]],['Deep grey nuclei',[0.3,0.1,0.09]],['Brainstem',[0,-0.5,0.07]]]);
  stations('hw_grey','matter',[['Gyrus (ridge)',[-0.5,0.72,0.08]],['Sulcus (groove)',[-0.78,0.1,0.08]],['Thalamus and basal ganglia: deep grey',[0.3,0.12,0.09]],['Temporal lobe cortex',[0.7,-0.3,0.08]]]);
  stations('hw_white','matter',[['Corpus callosum: links the hemispheres',[0,0.52,0.09]],['Corona radiata',[-0.4,0.42,0.08]],['Internal capsule',[0.21,0.2,0.09]],['Association fibers',[0.45,-0.05,0.08]]]);
  stations('hw_deep','matter',[['Caudate',[0.2,0.4,0.1]],['Putamen',[0.31,0.1,0.1]],['Globus pallidus',[0.235,0.0,0.1]],['Thalamus',[-0.13,0.12,0.1]],['Third ventricle',[0,0.2,0.1]],['Hypothalamus',[0,-0.1,0.09]]]);
  stations('hw_block','matter',[['Grey matter: cell bodies and dendrites',[BC[0]-0.22,BC[1]+0.5,BC[2]]],['White matter: myelinated axons',[BC[0]+0.22,BC[1]+0.5,BC[2]]],['Capillary',[BC[0]-0.05,BC[1]+0.3,BC[2]-0.1]]]);
  stations('hw_speed','matter',[['Bare axon: about 1 m/s',[SD[0],SD[1]+0.3,0]],['Myelinated axon: up to 120 m/s',[SD[0],SD[1]-0.32,0]]]);
  stations('hw_mind','matter',[['Grey matter: computing power',[-0.62,0.55,0.08]],['White matter: speed and coordination',[0.35,0.3,0.08]],['Frontal and parietal areas work together',[0,0.9,0.08]]]);

  /* ---------------- 4. communication across the brain */
  var GHOST=tmat('#9fb3d1',{transparent:true,opacity:0.17,roughness:0.8,depthWrite:false});
  [leftHemi,rightHemi].forEach(function(h){ hreg('hw_connectome',new THREE.Mesh(h.geometry,GHOST),'network',{pri:1,vol:true,ro:9,nopick:true}); });
  R.cerebellum.meshes.concat(R.midbrain.meshes,R.pons.meshes,R.medulla.meshes).forEach(function(m){ var g=new THREE.Mesh(m.geometry,GHOST); g.position.copy(m.position); g.scale.copy(m.scale); hreg('hw_connectome',g,'network',{pri:1,vol:true,ro:9,nopick:true}); });
  function sp(d,s){ return surfacePoint(d,s,0.0); }
  // hubs: position, network, label
  var NETC={dmn:R.hw_dmn.color,fpn:R.hw_fpn.color,sal:R.hw_sal.color,smn:R.hw_smn.color,thal:'#ff8fa3'};
  var HDEF={mpfc:{p:function(s){ return [s*0.07,0.3,0.78]; },net:'dmn',name:'Medial prefrontal cortex'},pcc:{p:function(s){ return [s*0.07,0.48,-0.32]; },net:'dmn',name:'Posterior cingulate'},
    prec:{p:function(s){ return [s*0.07,0.62,-0.5]; },net:'dmn',name:'Precuneus'},ipl:{p:function(s){ return sp([0.8,0.5,-0.5],s); },net:'dmn',name:'Angular gyrus (inferior parietal)'},
    temp:{p:function(s){ return sp([0.95,-0.3,-0.1],s); },net:'dmn',name:'Lateral temporal cortex'},hip:{p:function(s){ return [s*0.33,-0.15,-0.2]; },net:'dmn',name:'Hippocampus'},
    dlpfc:{p:function(s){ return sp([0.7,0.5,0.6],s); },net:'fpn',name:'Dorsolateral prefrontal cortex'},ips:{p:function(s){ return sp([0.6,0.75,-0.45],s); },net:'fpn',name:'Intraparietal sulcus'},
    fef:{p:function(s){ return sp([0.5,0.75,0.35],s); },net:'fpn',name:'Frontal eye field'},
    ins:{p:function(s){ return [s*0.56,0.0,0.08]; },net:'sal',name:'Anterior insula'},acc:{p:function(s){ return [s*0.07,0.42,0.42]; },net:'sal',name:'Anterior cingulate'},
    motor:{p:function(s){ return sp([0.6,0.85,0.05],s); },net:'smn',name:'Motor cortex'},sens:{p:function(s){ return sp([0.6,0.85,-0.14],s); },net:'smn',name:'Sensory cortex'},
    aud:{p:function(s){ return sp([0.97,-0.2,0.05],s); },net:'smn',name:'Auditory cortex'},v1:{p:function(s){ return sp([0.2,0.05,-1],s); },net:'smn',name:'Primary visual cortex'},
    v4:{p:function(s){ return sp([0.45,-0.55,-0.75],s); },net:'smn',name:'Visual area V4'},thal:{p:function(s){ return [s*0.14,0.12,-0.05]; },net:'thal',name:'Thalamus'}};
  var HUB={}, DEG={};
  [1,-1].forEach(function(s){ Object.keys(HDEF).forEach(function(k){ HUB[k+s]=HDEF[k].p(s); DEG[k+s]=0; }); });
  var WITHIN={dmn:[['mpfc','pcc'],['pcc','ipl'],['pcc','prec'],['pcc','hip'],['ipl','temp'],['mpfc','temp'],['prec','ipl']],
    fpn:[['dlpfc','ips'],['dlpfc','ipl'],['ips','fef'],['fef','dlpfc'],['ips','ipl']],
    sal:[['ins','acc'],['acc','mpfc'],['ins','temp']],
    smn:[['motor','sens'],['sens','aud'],['v1','v4'],['v4','temp'],['sens','ips'],['motor','fef']]};
  var BETWEEN=[['ins','dlpfc'],['acc','dlpfc'],['v4','ips'],['hip','temp'],['aud','temp'],['ips','prec'],['dlpfc','mpfc']];
  var CALL=['dlpfc','ipl','v1','motor','sens','pcc','mpfc','ips'], THAL=['motor','sens','v1','aud','dlpfc','pcc','acc','ins','ips'];
  Object.keys(WITHIN).forEach(function(n){ WITHIN[n].forEach(function(e){ [1,-1].forEach(function(s){ DEG[e[0]+s]++; DEG[e[1]+s]++; }); }); });
  BETWEEN.forEach(function(e){ [1,-1].forEach(function(s){ DEG[e[0]+s]++; DEG[e[1]+s]++; }); }); CALL.forEach(function(k){ DEG[k+1]++; DEG[k+'-1']++; }); THAL.forEach(function(k){ [1,-1].forEach(function(s){ DEG[k+s]++; DEG['thal'+s]++; }); });
  var hubMats={}; Object.keys(NETC).forEach(function(n){ hubMats[n]=tmat(NETC[n],{roughness:0.35,emissive:NETC[n],emissiveIntensity:0.45}); });
  Object.keys(HUB).forEach(function(k){ var base=k.replace(/-?1$/,''), n=HDEF[base].net, p=HUB[k], r=0.03+0.007*Math.min(8,DEG[k]);
    put('hw_hubs','network','h'+n,mesh(new THREE.SphereGeometry(r,16,12),hubMats[n],V(p).toArray()),{pri:3,net:n});
    put('hw_hubs','network','r'+n,mesh(new THREE.SphereGeometry(r*1.6,16,12),tmat(NETC[n],{transparent:true,opacity:0.18,depthWrite:false}),V(p).toArray()),{pri:3,net:n,nopick:true,ro:8}); });
  // long links run inside the brain, through the white matter
  function arc(a,b,col,key,net,r,step?,spd?){ var A=V(a), B=V(b), M=A.clone().lerp(B,0.5), d=M.clone().sub(BRAIN_C), L=A.distanceTo(B); M.sub(d.normalize().multiplyScalar(Math.min(0.35,0.12+0.18*L)));
    put('hw_arcs','network',key,pulseMesh([A,M,B],r||0.012,col,step||0.18,spd||0.9),{kind:'path',pri:2,net:net}); }
  [1,-1].forEach(function(s){
    Object.keys(WITHIN).forEach(function(n){ WITHIN[n].forEach(function(e){ arc(HUB[e[0]+s],HUB[e[1]+s],NETC[n],'w'+n,n,0.013); }); });
    BETWEEN.forEach(function(e){ arc(HUB[e[0]+s],HUB[e[1]+s],'#8fa3c8','bt','between',0.009,0.2,0.6); });
    THAL.forEach(function(k){ put('hw_arcs','network','th','thal'===k?null:pulseMesh([V(HUB['thal'+s]),V(HUB['thal'+s]).lerp(V(HUB[k+s]),0.5),V(HUB[k+s])],0.01,NETC.thal,0.14,0.9),{kind:'path',pri:2,net:'thal'}); });
  });
  CALL.forEach(function(k){ var A=V(HUB[k+1]), B=V(HUB[k+'-1']), M=new THREE.Vector3(0,Math.min(0.47,Math.max(0.3,(A.y+B.y)/2)),(A.z+B.z)/2*0.85); put('hw_arcs','network','cc',pulseMesh([A,M,B],0.015,'#f2c14e',0.18,0.9),{kind:'path',pri:2,net:'call'}); });
  put('hw_arcs','network','th',pulseMesh([HUB['thal1'],[0,0.1,-0.05],HUB['thal-1']],0.012,NETC.thal,0.14,0.9),{kind:'path',pri:2,net:'thal'});
  // the small-world layer: many short local links on the cortex
  var LOCM=tmat('#8fa3c8',{transparent:true,opacity:0.55,roughness:0.6}), locs=[];
  for(var li=0;li<110;li++){ var s=li%2?1:-1, dz=rr(-1,1), dy=rr(-0.7,1), dx=rr(0.15,1); var lq=sp([dx,dy,dz],s); if(lq.y<-0.45 && lq.z<-0.3) continue; locs.push(lq); put('hw_connectome','network','ln',mesh(new THREE.SphereGeometry(0.014,6,5),LOCM,lq.toArray()),{pri:1,nopick:true,net:'local'}); }
  locs.forEach(function(q,i){ var near=locs.map(function(o,j){ return [q.distanceTo(o),j]; }).filter(function(d){ return d[1]!==i && d[0]<0.42; }).sort(function(a,b){ return a[0]-b[0]; }).slice(0,2);
    near.forEach(function(d){ if(d[1]<i) return; var o=locs[d[1]], m=q.clone().lerp(o,0.5), out=m.clone().sub(BRAIN_C).normalize().multiplyScalar(0.025); m.add(out); put('hw_connectome','network','ll',tube([q,m,o],0.004,LOCM,5),{pri:1,nopick:true,net:'local'}); }); });
  flush();
  anch('network','hw_connectome',[0,0.9,0.1],[0,1,0.1]); anch('network','hw_hubs',HUB['ipl1']); anch('network','hw_arcs',[0.35,0.65,0.2]); anch('network','hw_sync',[0.3,-0.4,0.75]);
  anch('network','hw_dmn',HUB['pcc1']); anch('network','hw_fpn',HUB['dlpfc1']); anch('network','hw_sal',HUB['ins1']); anch('network','hw_smn',HUB['motor1']);
  stations('hw_connectome','network',[['Default mode hubs (gold)',HUB['pcc1']],['Attention hubs (blue)',HUB['dlpfc1']],['Salience hubs (red)',HUB['ins1']],['Sensory and motor hubs (green)',HUB['motor1']],['Thalamus: central relay (pink)',HUB['thal1']],['Local links: the small-world web',locs[4]]]);
  stations('hw_hubs','network',Object.keys(HDEF).map(function(k){ return [HDEF[k].name,HUB[k+1]]; }));
  stations('hw_arcs','network',[['Within a network: its own color',V(HUB['mpfc1']).lerp(V(HUB['pcc1']),0.5).add(new THREE.Vector3(0,-0.1,0))],['Between networks (grey)',V(HUB['ins1']).lerp(V(HUB['dlpfc1']),0.5)],['Commissural, through the corpus callosum (gold)',[0,0.45,0.1]],['Projection fibers to the thalamus (pink)',V(HUB['thal1']).lerp(V(HUB['motor1']),0.5)]]);
  stations('hw_sync','network',[['Hubs pulse in step',[0.25,0.75,0.0]],['Gamma: focused attention',HUB['dlpfc1']],['Theta: memory',HUB['hip1']],['Alpha: relaxed wakefulness',HUB['v1-1']]]);
  stations('hw_dmn','network',[['Medial prefrontal cortex',HUB['mpfc1']],['Posterior cingulate and precuneus',HUB['pcc1']],['Angular gyrus',HUB['ipl1']],['Lateral temporal cortex',HUB['temp1']],['Hippocampus',HUB['hip1']]]);
  stations('hw_fpn','network',[['Dorsolateral prefrontal cortex',HUB['dlpfc1']],['Intraparietal sulcus',HUB['ips1']],['Frontal eye field',HUB['fef1']]]);
  stations('hw_sal','network',[['Anterior insula',HUB['ins1']],['Anterior cingulate cortex',HUB['acc1']]]);
  stations('hw_smn','network',[['Motor cortex',HUB['motor1']],['Sensory cortex',HUB['sens1']],['Auditory cortex',HUB['aud1']],['Primary visual cortex',HUB['v1-1']],['V4: color and form',HUB['v41']]]);
  hwHubMats=hubMats;
  setHWAnchors();
}
function setHWAnchors(){ HW_IDS.forEach(function(id){ var a=hwAnch[hView][id]; if(a) anchors[id]={p:a.p,n:a.n}; else delete anchors[id]; }); }
function applyHWVis(){
  if(!hwBuilt) return;
  var on=mode==='hw';
  ['neuron','dendrites','matter','network'].forEach(function(v){ HW_G[v].visible=on && hView===v; });
}
function hwLabelOK(id){
  if(!hwBuilt || !anchors[id]) return false;
  var r=R[id]; if(r.hv!==hView) return false;
  var s=hwSel(); if(s) return s===id;
  if(HW_OVERS.indexOf(id)>=0) return !selected || selected===id;
  return true;
}
function applyHWColors(){
  if(!hwBuilt) return;
  var sel=hwSel(), hov=isHW(hovered)?hovered:null, WH=[1,1,1], with_=(sel && HW[sel] && HW[sel].with)||[], selNet=sel&&R[sel].net;
  HW_IDS.forEach(function(id){
    var lit0=!sel || sel===id || with_.indexOf(id)>=0, h=hov===id;
    R[id].meshes.forEach(function(m){
      var u=m.userData, lit=selNet?(u.net===selNet):lit0, c=lit?u.base:(hView==='network'?mix(u.base,[0.22,0.25,0.34],0.88):mix(u.base,[0.6,0.63,0.7],0.75)); if(h) c=mix(c,WH,0.28);
      m.material.color.setRGB(c[0],c[1],c[2]);
      var k=u.kind==='path'?((sel===id||h)?0.9:(lit?0.6:0.1)):(sel===id?Math.max(0.25,u.glow):(lit?u.glow:0));
      m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k);
      if(u.op0<1){ var o=lit?Math.min(0.95,u.op0*(sel===id?1.5:1)):u.op0*(hView==='network'?0.12:0.3); m.material.opacity=o; }
    });
  });
}
function setHView(v,keep?){
  if(v===hView) return;
  hView=v;
  [['#hvNeu','neuron'],['#hvDen','dendrites'],['#hvMat','matter'],['#hvNet','network']].forEach(function(b){ var on=b[1]===v; $(b[0]).classList.toggle('on',on); $(b[0]).setAttribute('aria-selected',on?'true':'false'); });
  setHWAnchors();
  if(!keep && isHW(selected) && R[selected].hv!==v){ selected=null; panel.classList.remove('open'); app.classList.remove('panel-open'); }
  setHover(null); applyVisibility(); refreshUI(); layout();
  if(keep) return;
  if(sideLayout()) select(HW_OVER[v]); else resetView();
}
function hwFocus(r){
  var v=r.view||HW_DEF[r.hv], at=r.at?new THREE.Vector3(r.at[0],r.at[1],r.at[2]):HW_C[r.hv];
  tgt.az=tgt.az+wrap(v.az*Math.PI/180-tgt.az); tgt.el=v.el*Math.PI/180; tgt.zoom=r.zoom||1; CENTER_T.copy(at);
}
function hwPickAt(){
  var list=hwPick[hView].filter(function(m){ return m.visible; });
  var hits=rc.intersectObjects(list,false), vol=null;
  for(var i=0;i<hits.length;i++){
    var u=hits[i].object.userData, id=u.region;
    if(!u.vol){ if(vol && vol.box && (u.box||0)!==vol.box) return vol.id; return id; }
    if(!vol || u.pri>vol.pri) vol={id:id,pri:u.pri,box:u.box||0};
  }
  return vol?vol.id:null;
}
function updateHWStations(taken){
  if(!hwStn.length) return;
  var on=mode==='hw' && showLabels && isHW(selected);
  hwStn.forEach(function(st){
    if(!on || st.id!==selected || st.view!==hView){ setLbl(st.el,false); return; }
    if(st.n){ tmpD.copy(camera.position).sub(st.p).normalize(); if(st.n.dot(tmpD)<0.1){ setLbl(st.el,false); return; } }
    tmpV.copy(st.p).project(camera); if(tmpV.z>1){ setLbl(st.el,false); return; }
    var y=(-tmpV.y*0.5+0.5)*H, w=(st.el._w||(st.el._w=st.el.offsetWidth||100))+6, x=lblX(st.el,(tmpV.x*0.5+0.5)*W,y);
    if(y<labTop || y>labBot){ setLbl(st.el,false); return; }
    for(var i=0;i<taken.length;i++){ var t=taken[i]; if(Math.abs(x-t.x)<(w+t.w)/2 && Math.abs(y-t.y)<22){ setLbl(st.el,false); return; } }
    taken.push({x:x,y:y,w:w}); setLbl(st.el,true,x,y);
  });
}
function hwFrame(dt){
  if(!hwBuilt || !signalsOn) return;
  var selNet=isHW(selected)&&R[selected].net;
  for(var j=0;j<hwPaths.length;j++){ var p=hwPaths[j]; if(p.visible && p.userData.grp.visible) p.userData.tex.offset.x-=dt*p.userData.spd*(selNet && p.userData.net===selNet?1.8:1); }
  if(hView==='network' && hwHubMats){ hwT+=dt; var sync=selected==='hw_sync', k=sync?0.55+0.45*Math.sin(hwT*2*Math.PI*1.1):1;
    Object.keys(hwHubMats).forEach(function(n,i){ hwHubMats[n].emissiveIntensity=sync?k:0.9+0.1*Math.sin(hwT*2*Math.PI*0.4+i*1.3); }); }
}
function enterHW(){ buildHW(); hwXrayBefore=xray; xrayTo(false); setHWAnchors(); }
function leaveHW(){ xrayTo(hwXrayBefore); }
function fillHW(r){
  var d=HW[r.id]||{}, tree=$('#pTree');
  tree.hidden=false;
  if(d.stats){ var fx=el('div','facts'); d.stats.forEach(function(s){ var c=el('div'); c.appendChild(el('b',null,s[0])); c.appendChild(el('span',null,s[1])); fx.appendChild(c); }); tree.appendChild(fx); }
  senseList('What it does',r.funcs);
  if(d.how) senseList('How it works',d.how,/^hw_(neuron|synapse|potential|network|sum|ltp|grow|matter|speed|connectome)$/.test(r.id));
  if(d.deep) senseList('A deeper look',d.deep);
  if(HW_OVERS.indexOf(r.id)>=0){
    thChips('Explore its parts',HW_IDS.filter(function(id){ return R[id].hv===r.hv && id!==r.id; }));
    thChips('More of the hardware',d.rel||[]);
    var vs=HW_VERSE[r.id]; if(vs){ var q=el('div','verse',vs[0]); q.appendChild(el('small',null,vs[1])); tree.appendChild(q); }
  } else {
    var rel=(d.rel||[]).slice(); if(rel.indexOf(HW_OVER[r.hv])<0) rel.push(HW_OVER[r.hv]);
    thChips('Related parts',rel);
  }
}
$('#hvNeu').addEventListener('click',function(){ setHView('neuron'); });
$('#hvDen').addEventListener('click',function(){ setHView('dendrites'); });
$('#hvMat').addEventListener('click',function(){ setHView('matter'); });
$('#hvNet').addEventListener('click',function(){ setHView('network'); });

/* ------------------------------------------------------------ sleep and the brain */
var SL={
 sl_night:{stats:[['~90 min','per sleep cycle'],['4–6','cycles a night'],['7–9 h','for most adults']],
  how:['Sleep begins with N1, a few minutes of drifting off, then N2 light sleep.',
   'Within about half an hour comes N3, deep slow-wave sleep. Deep sleep is longest in the first cycles of the night.',
   'About 70 to 90 minutes after falling asleep, the first short REM period arrives.',
   'The cycle then repeats. As the night goes on, deep sleep shrinks and REM periods grow longer, so most dreaming happens toward morning.',
   'Two forces time all this: sleep pressure, which builds while awake, and the body clock, which follows the day–night cycle.'],
  deep:['Typical shares of an adult night: N1 about 5 percent, N2 about 45 to 55 percent, N3 about 15 to 25 percent, and REM about 20 to 25 percent.',
   'Recommended sleep: newborns 14 to 17 hours, school-age children 9 to 12, teenagers 8 to 10, and adults at least 7 hours.',
   'At puberty the body clock shifts later by one to two hours, which is why teenagers often struggle with early mornings.',
   'Good sleep habits: a regular wake-up time, morning daylight, a cool, dark and quiet bedroom, no caffeine late in the day, and dimmer screens in the evening.',
   'Doctors study sleep with a polysomnogram, which records brain waves (EEG), eye movements, muscle tone, breathing and heart rhythm through the night. The graph at the bottom, a hypnogram, is how a night is summarized.'],
  reflect:['Scripture treats sleep as a gift rather than a weakness. Each night we lay down our work and our worries, trusting the One who “shall neither slumber nor sleep” (Psalm 121:4) to keep watch.',
   'Even Jesus, fully human, slept in the boat during a storm (Mark 4:38). Rest is part of how we were made, and the weekly Sabbath builds the same rhythm into life.',
   'The science shows how much careful work happens while we rest: repair, cleaning and memory. Sleep is not wasted time but part of a design that restores us for each new day.'],
  rel:['sl_switch']},
 sl_wake:{stats:[['13–30 Hz','beta waves when alert'],['8–12 Hz','alpha when relaxed'],['high','muscle tone']],
  how:['Alert waking: fast, small beta waves as many neurons work on different tasks.','Eyes closed and relaxed: a steady alpha rhythm over the back of the head.','The arousal system keeps the thalamus open, so sensations reach the cortex.'],
  deep:['Before sleep, a quiet wind-down routine helps the alpha rhythm settle in, while stress and bright screens keep the brain in beta.'], rel:['sl_n1','sl_arousal']},
 sl_n1:{stats:[['4–7 Hz','theta waves'],['~5%','of the night'],['1–7 min','each time']],
  how:['The alpha rhythm breaks up and is replaced by slower theta waves.','The eyes make slow, rolling movements under the eyelids.','Muscles relax and thoughts become dream-like fragments.'],
  deep:['Sharp vertex waves can appear over the top of the head toward the end of N1.','If someone is woken in N1, they often say they were not asleep at all.'], rel:['sl_wake','sl_n2']},
 sl_n2:{stats:[['11–16 Hz','sleep spindles'],['~50%','of the night'],['falling','body temperature']],
  how:['The thalamic reticular nucleus produces spindles, half-second to two-second bursts of fast waves.','K-complexes, large single waves, appear, often in response to a sound.','Heart rate and breathing slow and become regular.'],
  deep:['Spindles are linked to learning: after practicing a new skill, spindles tend to increase over the brain areas that were used.','N2 makes up a larger share of sleep as people get older.'], rel:['sl_thal','sl_n3']},
 sl_n3:{stats:[['0.5–2 Hz','delta waves'],['~20%','of the night'],['hardest','stage to wake from']],
  how:['Large groups of cortical neurons alternate together between firing and pausing about once a second, producing slow waves.','During each “up” state, the thalamus adds spindles and the hippocampus fires sharp-wave ripples, replaying memories.','Brain energy use drops by roughly a third compared with waking.','Growth hormone surges and the body repairs tissue.'],
  deep:['Deep sleep is strongest early in the night and when sleep pressure is high, for example after a long day.','Waking someone from deep sleep often leaves them groggy and confused for a while, called sleep inertia.','Children have far more deep sleep than adults, and it declines steadily from the teenage years.'],
  rel:['sl_memory','sl_glymph']},
 sl_rem:{stats:[['~25%','of the night'],['70–90 min','until the first REM'],['~0','muscle tone']],
  how:['REM-on neurons in the pons switch on and activate the cortex through the thalamus.','Brain waves become low and fast, similar to waking, with sawtooth waves.','A pathway from the pons to the medulla and spinal cord paralyzes the muscles.','The eyes move rapidly, and heart rate and breathing become irregular.','The amygdala and visual areas are very active; the dorsolateral prefrontal cortex is quieter.'],
  deep:['Body temperature control is largely switched off during REM, which is one reason a too-warm or too-cold room disturbs it.','Many medicines for depression reduce REM sleep, and alcohol suppresses it early in the night.','Dreams also occur in NREM sleep, but they tend to be shorter and more thought-like.'],
  rel:['sl_remsw','sl_memory']},
 sl_switch:{stats:[['2','forces: sleep pressure and the clock'],['~24 h','body-clock cycle'],['seconds','to flip between states']],
  how:['During the day, the arousal system (orange) keeps the cortex awake, and orexin (green) holds it steady.','Through the day, adenosine builds up and the body clock signals that night is coming.','At night, the VLPO (purple) switches on and turns the arousal system off. Melatonin rises.','Inside sleep, a REM switch in the pons alternates NREM and REM about every 90 minutes.'],
  deep:['Because the two sides inhibit each other, the brain avoids lingering half-asleep. This is the flip-flop switch.','The two forces come from the two-process model, proposed by Alexander Borbély in 1982: Process S (sleep pressure) and Process C (the circadian clock).','Pathways in the model are dim when that circuit is quiet and bright and moving when it is active. Try the Day and Night buttons.'],
  reflect:['“I will both lay me down in peace, and sleep: for thou, LORD, only makest me dwell in safety.” (Psalm 4:8, KJV) Lying down to sleep is a daily act of trust: the body hands control to circuits it does not consciously run, and the believer rests in God’s keeping.'],
  rel:['sl_night']},
 sl_scn:{how:['Special light-sensing cells in the retina contain melanopsin and respond most to blue light.','They send signals along the retinohypothalamic tract directly to the SCN.','Inside each SCN neuron, clock genes such as CLOCK, BMAL1, PER and CRY turn each other on and off in a loop lasting about 24 hours.','The SCN then sets clocks in organs throughout the body.'],
  deep:['Left in constant darkness, the human clock runs slightly longer than 24 hours, about 24.2 hours on average, so daily light keeps it on time.','Morning light moves the clock earlier; evening light pushes it later.'], with:['sl_pineal'], rel:['sl_pineal','sl_vlpo']},
 sl_pineal:{how:['At night the SCN lets a signal pass to the paraventricular nucleus of the hypothalamus.','The signal travels down to the spinal cord at chest level, out to the superior cervical ganglion in the neck, and back up along nerves to the pineal gland.','The pineal gland turns serotonin into melatonin and releases it into the blood.','Light reaching the eyes stops the signal within minutes.'],
  deep:['Melatonin levels in the blood rise about two hours before your usual bedtime and peak in the middle of the night.'], with:['sl_scn'], rel:['sl_scn']},
 sl_vlpo:{how:['VLPO neurons fire fastest during sleep.','They inhibit the histamine, noradrenaline, serotonin and orexin neurons.','Adenosine and warm body temperature help switch them on.'],
  deep:['A second sleep-promoting group, in the median preoptic nucleus, becomes active as sleep pressure builds, even before sleep begins.'], with:['sl_arousal'], rel:['sl_arousal','sl_orexin']},
 sl_orexin:{how:['Orexin neurons send fibers to all parts of the arousal system and to the cortex.','They fire during active waking and fall silent during sleep.','They keep features of REM sleep, such as muscle paralysis, from slipping into waking life.'],
  deep:['A newer class of sleeping pills, orexin receptor blockers, works by blocking this wake signal instead of sedating the whole brain.'], with:['sl_arousal'], rel:['sl_arousal','sl_vlpo']},
 sl_arousal:{how:['A dorsal route runs from the brainstem to the thalamus, opening the sensory gate.','A ventral route runs through the hypothalamus and basal forebrain directly to the cortex.','Together they keep the cortex in an awake, responsive state.'],
  deep:['Noradrenaline and serotonin neurons fall almost silent in REM sleep, while acetylcholine neurons become active again, which helps explain how REM is like waking in some ways and unlike it in others.'], rel:['sl_vlpo','sl_orexin']},
 sl_remsw:{how:['REM-on neurons in the sublaterodorsal nucleus and nearby areas switch on.','They activate the cortex and hippocampus through the thalamus and basal forebrain.','They excite neurons in the ventral medulla and spinal cord, which release GABA and glycine onto motor neurons, blocking movement.'],
  deep:['REM-off neurons in the midbrain and orexin from the hypothalamus hold the REM switch off during waking.'], rel:['sl_rem','sl_thal']},
 sl_thal:{how:['During NREM, thalamic neurons switch to a rhythmic bursting mode that blocks the faithful relay of sensations.','The thalamic reticular nucleus paces this bursting, producing spindles.','Slow waves in the cortex, spindles in the thalamus and ripples in the hippocampus line up in time during deep sleep.'],
  deep:['This three-way timing of slow waves, spindles and ripples is thought to be how memories are passed from the hippocampus to the cortex.'], rel:['sl_n2','sl_memory']},
 sl_adeno:{how:['Neurons use ATP for energy; its breakdown leaves adenosine outside the cells.','Adenosine binds receptors that quiet the arousal system and activate sleep-promoting neurons.','During sleep, adenosine levels fall again.'],
  deep:['Sleep pressure is Process S in the two-process model. It rises through the day and falls during sleep, while the body clock (Process C) rises and falls on its own daily schedule.'], rel:['sl_vlpo','sl_switch']},
 sl_glymph:{how:['Cerebrospinal fluid flows in along the spaces around arteries, pushed by the pulsing of the vessels.','Water channels (aquaporin-4) on astrocyte feet let it pass into the brain tissue.','It mixes with the fluid between cells, collects waste, and drains out along the veins toward the lymphatic system.'],
  deep:['In 2019, brain scans of sleeping people showed large, slow waves of cerebrospinal fluid during deep sleep, timed with the brain’s slow waves.'], rel:['sl_n3','sl_memory']},
 sl_memory:{how:['During learning, the hippocampus quickly records new experiences.','In deep sleep, it replays them in sharp-wave ripples, many times faster than real time.','Ripples arrive during spindles and slow-wave “up” states, when the cortex is ready to listen.','Over many nights, memories become stored more independently in the cortex.'],
  deep:['A short nap with deep sleep or spindles can improve memory for facts learned just before.','REM sleep seems especially important for emotional memories and for finding connections between ideas.'], rel:['sl_n3','sl_thal']}
};
var SL_VERSE={sl_night:['“I laid me down and slept; I awaked; for the LORD sustained me.”','Psalm 3:5 (KJV)'],
 sl_switch:['“It is vain for you to rise up early, to sit up late, to eat the bread of sorrows: for so he giveth his beloved sleep.”','Psalm 127:2 (KJV)']};
// a typical adult night: stage and start minute (ends at 480)
var SL_NIGHT: any[]=[['W',0],['N1',12],['N2',17],['N3',35],['N2',75],['REM',82],['N2',92],['N3',112],['N2',145],['REM',160],['N1',180],['N2',183],['N3',215],['N2',228],['REM',250],['W',275],['N1',277],['N2',281],['REM',330],['N2',360],['REM',395],['N1',425],['N2',428],['W',465]];
var SL_STAGE_ID={W:'sl_wake',N1:'sl_n1',N2:'sl_n2',N3:'sl_n3',REM:'sl_rem'}, SL_JUMP={sl_wake:5,sl_n1:14,sl_n2:25,sl_n3:50,sl_rem:340};
var SL_INFO={W:{name:'Awake',wave:'Beta and alpha waves',muscle:'Normal tone',eyes:'Blinks and quick glances'},
 N1:{name:'N1: falling asleep',wave:'Theta waves, 4–7 Hz',muscle:'Relaxing',eyes:'Slow rolling'},
 N2:{name:'N2: light sleep',wave:'Spindles and K-complexes',muscle:'Relaxed',eyes:'Still'},
 N3:{name:'N3: deep sleep',wave:'Slow delta waves, 0.5–2 Hz',muscle:'Relaxed',eyes:'Still'},
 REM:{name:'REM: dreaming',wave:'Fast, small waves and sawtooth waves',muscle:'Paralyzed',eyes:'Rapid movements'}};
// relative activity of each brain region in each stage (0 to 1), from brain-imaging studies
var SL_ACT=(function(){
  var base={W:0.72,N1:0.58,N2:0.45,N3:0.24,REM:0.62}, a: Record<string, any>={};
  ['W','N1','N2','N3','REM'].forEach(function(st){ a[st]={}; });
  function set(ids,vals){ ids.forEach(function(id){ ['W','N1','N2','N3','REM'].forEach(function(st,i){ a[st][id]=vals[i]; }); }); }
  set(['prefrontal'],[0.85,0.6,0.42,0.18,0.3]); set(['premotor','motor'],[0.7,0.55,0.42,0.22,0.62]); set(['sensory','parietal'],[0.72,0.55,0.42,0.22,0.45]);
  set(['occipital'],[0.75,0.5,0.42,0.25,0.72]); set(['temporal','auditory','wernicke'],[0.7,0.55,0.45,0.25,0.75]); set(['broca'],[0.72,0.55,0.42,0.2,0.45]);
  set(['thalamus'],[0.8,0.6,0.5,0.25,0.78]); set(['hippocampus'],[0.65,0.55,0.55,0.55,0.75]); set(['amygdala'],[0.6,0.5,0.4,0.3,0.92]);
  set(['cingulate'],[0.72,0.55,0.45,0.25,0.82]); set(['insula'],[0.65,0.5,0.42,0.28,0.6]); set(['basal'],[0.7,0.55,0.45,0.28,0.6]);
  set(['hypothalamus'],[0.62,0.55,0.5,0.42,0.55]); set(['pituitary'],[0.5,0.5,0.6,0.85,0.5]); set(['pons'],[0.6,0.5,0.45,0.35,0.95]); set(['midbrain'],[0.65,0.5,0.42,0.32,0.75]);
  set(['medulla'],[0.6,0.55,0.55,0.55,0.6]); set(['cerebellum'],[0.68,0.5,0.4,0.25,0.5]); set(['snigra'],[0.6,0.5,0.45,0.35,0.6]); set(['callosum'],[0.5,0.45,0.4,0.3,0.5]);
  a.base=base; return a;
})();
var SL_IDS=REGIONS.filter(function(r){ return r.mode==='sleep'; }).map(function(r){ return r.id; });
var SL_OVER={cycle:'sl_night',circuits:'sl_switch'}, SL_OVERS=['sl_night','sl_switch'];
var PRIORITY_SL=SL_IDS.filter(function(id){ return SL_OVERS.indexOf(id)<0; }).concat(SL_OVERS);
var slv='cycle', slBuilt=false, slG=new THREE.Group(), slPick=[], slPaths=[], slStn=[], slStageStn=[], slAnch={}, slXrayBefore=false;
var slSigWas=null, slMoving=true, slColDirty=true, slEegKey='', slHypKey='', slT=5, slPlaying=false, slDay=true, slStage='W', slAct: Record<string, any>={}, slColT=0, slEegT=17.5, slLastTxt='', slbar=$('#slbar');
slG.visible=false; scene.add(slG);
function isSL(id){ return !!(id && R[id] && R[id].mode==='sleep'); }
function slSel(){ return (isSL(selected) && SL_OVERS.indexOf(selected)<0)?selected:null; }
function slStageAt(t){ var s='W'; for(var i=0;i<SL_NIGHT.length;i++){ if(t>=SL_NIGHT[i][1]) s=SL_NIGHT[i][0]; else break; } return s; }
function slClock(t){ var m=Math.round(23*60+t)%(24*60), h=Math.floor(m/60), mm=m%60, ap=h>=12?'pm':'am', h12=h%12||12; return h12+':'+(mm<10?'0':'')+mm+' '+ap; }
function buildSleep(){
  if(slBuilt) return; slBuilt=true;
  function V(a){ return a.isVector3?a.clone():new THREE.Vector3(a[0],a[1],a[2]); }
  var rnd=(function(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })(1909);
  function rr(a,b){ return a+(b-a)*rnd(); }
  function S(t,ax,az){ var c=stemCurve.getPointAt(t), r=0.12*stemTaper(t); return [c.x+ax*r,c.y,c.z+az*r]; }
  function tmat(c,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.4,metalness:0,transparent:true},o||{})); }
  function sreg(id,m,o){ o=o||{};
    m.userData={region:id,sleep:true,phase:o.phase||'both',kind:o.kind||'part',tex:m.userData.tex||null,spd:m.userData.spd||0.8,base:[m.material.color.r,m.material.color.g,m.material.color.b],op0:o.op||m.material.opacity};
    m.material.transparent=true; if(o.kind==='path') slPaths.push(m); m.renderOrder=o.ro||5;
    R[id].meshes.push(m); slG.add(m); if(!o.nopick) slPick.push(m); return m; }
  var buckets={}, order=[];
  function put(id,key,mesh,o){ var k=id+'|'+key; if(!buckets[k]){ buckets[k]={id:id,list:[],o:o||{}}; order.push(k); } buckets[k].list.push(mesh); }
  function flush(){ order.forEach(function(k){ var b=buckets[k], L=b.list, first=L[0], m=first;
      if(L.length>1){ var mat=first.material, tex=null; if(first.userData.tex){ tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; mat=mat.clone(); mat.emissiveMap=tex; }
        m=new THREE.Mesh(mergeMeshes(L),mat); m.userData.tex=tex; m.userData.spd=first.userData.spd||0.8; L.forEach(function(o){ o.geometry.dispose(); }); }
      sreg(b.id,m,b.o); }); buckets={}; order=[]; }
  function ball(p,r,c,glow?){ var m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),tmat(c,{emissive:c,emissiveIntensity:glow==null?0.45:glow})); m.position.set(p[0],p[1],p[2]); return m; }
  function pulse(pts,r,col,step,spd?){ var c=new THREE.CatmullRomCurve3(pts.map(V),false,'centripetal'), L=c.getLength(), tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping;
    tex.repeat.set(Math.max(1,Math.round(L/(step||0.14))),1); tex.offset.x=rnd();
    var m=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(12,Math.round(L*60)),r||0.01,7,false),tmat(col,{emissive:col,emissiveMap:tex}));
    m.userData.tex=tex; m.userData.spd=spd||0.8; return m; }
  function stations(id,list){ list.forEach(function(st){ var el=document.createElement('div'); el.className='label stn'; el.style.setProperty('--c',R[id].color); el.innerHTML='<i class="dot"></i>'; el.appendChild(document.createTextNode(st[0])); labelsEl.appendChild(el); slStn.push({el:el,p:V(st[1]),n:st[2]?V(st[2]).normalize():null,id:id}); }); }
  function M(s,a){ return [s*a[0],a[1],a[2]]; }
  var CTX=function(id){ return anchors[id].p.clone(); };
  // landmarks (brain coordinates; +x is the person's left)
  var SCN=function(s){ return [s*0.025,-0.2,0.27]; }, VLPO=function(s){ return [s*0.055,-0.16,0.29]; }, OX=function(s){ return [s*0.09,-0.09,0.15]; }, TMN=function(s){ return [s*0.05,-0.12,0.07]; };
  var BF=function(s){ return [s*0.13,-0.07,0.3]; }, PVN=function(s){ return [s*0.03,-0.07,0.18]; }, LC=function(s){ return S(0.36,s*0.4,-0.85); }, PPT=function(s){ return S(0.18,s*0.35,-0.6); }, SLD=function(s){ return S(0.42,s*0.3,-0.45); };
  var RAPHE=[S(0.25,0,-0.45),S(0.45,0,-0.35),S(0.62,0,-0.3)], VMED=S(0.82,0,0.35), PIN=[0,0.0,-0.25], THAL=function(s){ return [s*0.14,0.13,-0.05]; }, HIP=function(s){ return [s*0.3,-0.16,-0.2]; };
  var cx={pf:function(s){ return surfacePoint(lat(0.62,0.25),s,-0.04); }, mo:function(s){ return surfacePoint(lat(0.05,0.7),s,-0.04); }, pa:function(s){ return surfacePoint(lat(-0.45,0.55),s,-0.04); }, oc:function(s){ return surfacePoint(lat(-0.85,0.05),s,-0.04); }, te:function(s){ return surfacePoint(lat(0.1,-0.4),s,-0.04); }};
  var OR='#ff9f1c', GR='#06d6a0', PU='#9d4edd', YE='#ffd166', BL='#4cc9f0', PK='#ff6f91', RD='#ef476f', CY='#5aa9e6', MEL='#c77dff';
  [1,-1].forEach(function(s){
    // body clock: light path and SCN
    put('sl_scn','m',ball(SCN(s),0.024,R.sl_scn.color),{});
    put('sl_scn','p',pulse([[s*0.17,-0.26,0.5],[s*0.08,-0.25,0.36],[s*0.03,-0.235,0.3],SCN(s)],0.009,YE,0.12),{kind:'path',phase:'day'});
    // melatonin route: SCN -> PVN -> spinal cord -> neck ganglion -> pineal
    put('sl_pineal','p',pulse([SCN(s),PVN(s),S(0.35,s*0.5,0.3),S(0.8,s*0.5,0.2),S(1,s*0.6,0)],0.008,MEL,0.14),{kind:'path',phase:'night'});
    put('sl_pineal','p',pulse([S(1,s*0.9,-0.2),[s*0.26,-0.8,-0.16],[s*0.24,-0.4,-0.22],[s*0.1,-0.08,-0.26],PIN],0.008,MEL,0.14),{kind:'path',phase:'night'});
    // sleep switch
    put('sl_vlpo','m',ball(VLPO(s),0.024,R.sl_vlpo.color),{});
    [TMN(s),OX(s),LC(s),RAPHE[0],PPT(s)].forEach(function(t){ var a=V(VLPO(s)), b=V(t), m=a.clone().lerp(b,0.5); m.x+=s*0.04; put('sl_vlpo','p',pulse([a,m,b],0.008,PU,0.12),{kind:'path',phase:'night'}); });
    for(var i=0;i<6;i++){ var o=OX(s); put('sl_orexin','m',ball([o[0]+rr(-0.02,0.02),o[1]+rr(-0.02,0.02),o[2]+rr(-0.03,0.03)],0.011,R.sl_orexin.color),{}); }
    [LC(s),TMN(s),BF(s),cx.pf(s)].forEach(function(t){ var a=V(OX(s)), b=V(t), m=a.clone().lerp(b,0.5); m.y+=0.05; put('sl_orexin','p',pulse([a,m,b],0.008,GR,0.12),{kind:'path',phase:'day'}); });
    // arousal system: brainstem and hypothalamic centers to thalamus and cortex
    put('sl_arousal','m',ball(LC(s),0.022,'#3a86ff'),{}); put('sl_arousal','m',ball(PPT(s),0.02,OR),{}); put('sl_arousal','m',ball(TMN(s),0.02,OR),{}); put('sl_arousal','m',ball(BF(s),0.022,OR),{});
    put('sl_arousal','p',pulse([PPT(s),S(0.05,s*0.4,-0.3),THAL(s)],0.01,OR,0.13),{kind:'path',phase:'day'});
    [cx.pf(s),cx.mo(s),cx.pa(s),cx.oc(s),cx.te(s)].forEach(function(c,i){ var t=V(THAL(s)); put('sl_arousal','p',pulse([t,t.clone().lerp(V(c),0.5).add(new THREE.Vector3(0,0.06,0)),c],0.008,OR,0.13),{kind:'path',phase:'day'}); });
    put('sl_arousal','p',pulse([LC(s),S(0.15,s*0.6,-0.2),TMN(s),BF(s),cx.pf(s)],0.009,OR,0.13),{kind:'path',phase:'day'});
    put('sl_arousal','p',pulse([LC(s),S(0.1,s*0.9,-0.6),[s*0.3,0.2,-0.2],cx.pa(s)],0.008,OR,0.13),{kind:'path',phase:'day'});
    // REM switch and the paralysis pathway
    put('sl_remsw','m',ball(SLD(s),0.022,R.sl_remsw.color),{});
    put('sl_remsw','p',pulse([SLD(s),S(0.62,s*0.25,0.1),VMED],0.009,RD,0.12),{kind:'path',phase:'night'});
    put('sl_remsw','p',pulse([SLD(s),S(0.15,s*0.35,-0.3),THAL(s)],0.008,RD,0.12),{kind:'path',phase:'night'});
    // thalamus: reticular shell and spindles
    var sh=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),tmat(R.sl_thal.color,{opacity:0.22,depthWrite:false})); sh.position.set(THAL(s)[0],0.12,-0.05); sh.scale.set(0.15,0.12,0.19); put('sl_thal','sh',sh,{op:0.22,ro:4});
    [cx.mo(s),cx.pa(s),cx.te(s)].forEach(function(c){ var t=V(THAL(s)), m=t.clone().lerp(V(c),0.5); m.y+=0.08; put('sl_thal','p',pulse([t,m,c],0.008,BL,0.09,1.4),{kind:'path',phase:'night'}); });
    // memory replay: hippocampus to cortex
    put('sl_memory','m',ball(HIP(s),0.03,R.sl_memory.color),{});
    put('sl_memory','p',pulse([HIP(s),[s*0.28,0.1,0.0],[s*0.22,0.3,0.3],cx.pf(s)],0.01,PK,0.08,1.8),{kind:'path',phase:'night'});
    put('sl_memory','p',pulse([HIP(s),[s*0.32,0.05,-0.35],cx.pa(s)],0.009,PK,0.08,1.8),{kind:'path',phase:'night'});
    // overnight clean-up: in along arteries, out along veins
    [[0.3,-0.2],[-0.15,0.1],[-0.55,0.15],[0.55,0.1]].forEach(function(q){ var su=surfacePoint(lat(q[0],q[1]),s,-0.01), dir=su.clone().sub(BRAIN_C).normalize(), deep=su.clone().sub(dir.clone().multiplyScalar(0.22));
      var su2=surfacePoint(lat(q[0]-0.12,q[1]+0.18),s,-0.01);
      put('sl_glymph','p',pulse([su,su.clone().lerp(deep,0.5),deep],0.009,CY,0.07,0.9),{kind:'path',phase:'night'});
      put('sl_glymph','p',pulse([deep,deep.clone().lerp(su2,0.5).add(new THREE.Vector3(0,0.04,0)),su2,[0,0.72,su2.z*0.9]],0.007,'#a9c0ff',0.07,0.9),{kind:'path',phase:'night'}); });
  });
  RAPHE.forEach(function(r){ put('sl_arousal','m',ball(r,0.018,'#e9c46a'),{}); });
  put('sl_arousal','p',pulse([RAPHE[1],RAPHE[0],[0,0.05,-0.1],[0.05,0.35,0.2],[0.04,0.55,0.4]],0.008,OR,0.13),{kind:'path',phase:'day'});
  put('sl_remsw','m',ball(VMED,0.02,R.sl_remsw.color),{});
  put('sl_remsw','p',pulse([VMED,S(0.95,0,0.3),[0,-1.3,-0.38]],0.01,RD,0.12),{kind:'path',phase:'night'});
  var pin=ball(PIN,1,R.sl_pineal.color,0.35); pin.scale.set(0.028,0.024,0.04); put('sl_pineal','m',pin,{});
  // melatonin released into the blood (small specks around the pineal)
  for(var mi=0;mi<14;mi++) put('sl_pineal','mel',ball([rr(-0.08,0.08),rr(-0.06,0.08),-0.25+rr(-0.08,0.08)],0.008,MEL,0.6),{phase:'night'});
  // sleep pressure: adenosine specks, densest in the basal forebrain
  for(var ai=0;ai<130;ai++){ var s2=ai%2?1:-1, near=ai<40, p;
    if(near){ var b=BF(s2); p=[b[0]+rr(-0.07,0.07),b[1]+rr(-0.05,0.07),b[2]+rr(-0.07,0.07)]; }
    else { var d=lat(rr(-0.8,0.7),rr(-0.3,0.8)), sp=surfacePoint(d,s2,0); p=sp.clone().lerp(BRAIN_C,rr(0.12,0.5)).toArray(); }
    put('sl_adeno',ai%4===0?'a2':'a1',ball(p,0.012,R.sl_adeno.color,0.5),{phase:ai%4===0?'both':'day'}); }
  flush();
  // label points and stations
  function A(id,p,n?){ slAnch[id]={p:V(p),n:n?V(n).normalize():null}; }
  A('sl_scn',[0.03,-0.21,0.29]); A('sl_pineal',[0.02,0.03,-0.26]); A('sl_vlpo',VLPO(1)); A('sl_orexin',OX(1)); A('sl_arousal',(function(){ var a=LC(1), b=TMN(1); return [(a[0]+b[0])/2,(a[1]+b[1])/2+0.06,(a[2]+b[2])/2]; })()); A('sl_remsw',SLD(-1));
  A('sl_thal',[0.15,0.24,-0.05]); A('sl_adeno',[0.2,-0.02,0.32]); A('sl_glymph',surfacePoint(lat(-0.15,0.1),1,0.04),lat(-0.15,0.1)); A('sl_memory',HIP(1)); A('sl_switch',[0,-0.1,0.2]);
  stations('sl_scn',[['Light from the eyes',[0.1,-0.25,0.38]],['Optic chiasm',[0,-0.25,0.3]],['SCN: master clock',SCN(1)]]);
  stations('sl_pineal',[['SCN',SCN(-1)],['Down the spinal cord',S(0.8,0.5,0.2)],['Back up via a neck ganglion',[0.25,-0.5,-0.2]],['Pineal gland: melatonin',PIN]]);
  stations('sl_vlpo',[['VLPO (sleep-on)',VLPO(1)],['Turns off histamine (TMN)',TMN(-1)],['Turns off orexin',OX(-1)],['Turns off the brainstem arousal centers',LC(1)]]);
  stations('sl_orexin',[['Orexin neurons',OX(1)],['To the locus coeruleus',LC(-1)],['To the cortex',cx.pf(1)]]);
  stations('sl_arousal',[['Locus coeruleus: noradrenaline',LC(1)],['Raphe nuclei: serotonin',RAPHE[1]],['Brainstem: acetylcholine',PPT(-1)],['Tuberomammillary: histamine',TMN(1)],['Basal forebrain',BF(1)],['Thalamus: gate open',THAL(-1)],['Cortex kept awake',cx.pa(1)]]);
  stations('sl_remsw',[['REM-on neurons (pons)',SLD(1)],['To the medulla',VMED],['Motor neurons switched off',[0,-1.2,-0.34]],['Thalamus: wakes the cortex for dreams',THAL(-1)]]);
  stations('sl_thal',[['Thalamic reticular nucleus',[0.24,0.18,-0.05]],['Spindles to the cortex',cx.mo(1)],['Sensory gate',THAL(-1)]]);
  stations('sl_adeno',[['Densest in the basal forebrain',BF(1)],['Builds up through the day',cx.pa(-1)]]);
  stations('sl_glymph',[['In along arteries',surfacePoint(lat(0.3,-0.2),1,0.04)],['Through the tissue',[0.3,0.15,-0.1]],['Out along veins',[0,0.78,-0.1]]]);
  stations('sl_memory',[['Hippocampus: replay',HIP(1)],['To the prefrontal cortex',cx.pf(1)],['To the parietal cortex',cx.pa(1)]]);
  // stage labels for the night view
  var stg={W:[['Prefrontal cortex: alert','prefrontal'],['Thalamus: gate open',THAL(1)],['Visual cortex: alpha when eyes close','occipital']],
    N1:[['Alpha fades into theta','occipital'],['Thoughts turn dream-like','temporal'],['Muscles start to relax',S(0.6,1.2,0.3)]],
    N2:[['Thalamus: sleep spindles',THAL(1)],['Cortex: K-complexes','parietal'],['Senses gated out','auditory']],
    N3:[['Slow waves sweep front to back','premotor'],['Prefrontal: deepest rest','prefrontal'],['Hippocampus: replaying the day',HIP(1)],['Pituitary: growth hormone',[0,-0.27,0.22]]],
    REM:[['Visual areas: dream images','occipital'],['Amygdala: emotions',[0.34,-0.2,0.18]],['Prefrontal: quieter','prefrontal'],['Pons: REM switch, body paralyzed',S(0.4,1.2,0)],['Motor cortex busy, muscles blocked','motor']]};
  Object.keys(stg).forEach(function(k){ stg[k].forEach(function(st){ var p,n=null; if(typeof st[1]==='string'){ p=anchors[st[1]].p.clone(); n=anchors[st[1]].n?anchors[st[1]].n.clone():null; } else p=V(st[1]);
    var el=document.createElement('div'); el.className='label stn'; el.style.setProperty('--c',R[SL_STAGE_ID[k]].color); el.innerHTML='<i class="dot"></i>'; el.appendChild(document.createTextNode(st[0])); labelsEl.appendChild(el); slStageStn.push({el:el,p:p,n:n,stage:k}); }); });
  setSLAnchors();
}
function setSLAnchors(){ SL_IDS.forEach(function(id){ var a=(slv==='circuits')?slAnch[id]:null; if(a) anchors[id]={p:a.p,n:a.n}; else delete anchors[id]; }); }
function slLabelOK(id){
  if(!slBuilt || !anchors[id] || slv!=='circuits' || R[id].lv!=='circuits') return false;
  var s=slSel(); if(s) return s===id;
  return SL_OVERS.indexOf(id)<0 || selected===id;
}
var SL_HEAT: any[]=[[0,'#23306e'],[0.25,'#3a6ff0'],[0.45,'#2ec4b6'],[0.65,'#ffd166'],[0.85,'#ff8c42'],[1,'#ef476f']].map(function(a){ return [a[0],hexArr(a[1])]; });
function slHeat(v){ v=clamp(v,0,1); for(var i=1;i<SL_HEAT.length;i++){ if(v<=SL_HEAT[i][0]){ var a=SL_HEAT[i-1],b=SL_HEAT[i]; return mix(a[1],b[1],(v-a[0])/(b[0]-a[0])); } } return SL_HEAT[SL_HEAT.length-1][1]; }
var SL_FRONT={prefrontal:0.8,premotor:0.4,broca:0.45,motor:0.15,sensory:-0.05,parietal:-0.35,wernicke:-0.3,temporal:0.1,auditory:0.05,occipital:-0.85};
function applySleepColors(){
  if(!slBuilt) return;
  var NEU=[0.72,0.76,0.84], sel=slSel(), hov=isSL(hovered)?hovered:null;
  if(slv==='cycle'){
    var tn=performance.now()/1000, n3=slAct._n3||0;
    var st=CORTEX_IDS.map(function(id){ var v=slAct[id]!=null?slAct[id]:0.5; if(signalsOn && n3>0.05) v+=0.22*n3*Math.sin(2*Math.PI*0.8*tn-(0.9-SL_FRONT[id])*2.2); return slHeat(v); });
    cortexMeshes.forEach(function(m){ var col=m.geometry.attributes.color, fr=m.userData.faceReg, vr=m.userData.vReg, v2=m.userData.vReg2, vm=m.userData.vMix, fu=m.userData.fUni, a=col.array; for(var f=0;f<fr.length;f++){ if(fu[f]){ var cq=st[vr[f*3]], o=f*9; a[o]=a[o+3]=a[o+6]=cq[0]; a[o+1]=a[o+4]=a[o+7]=cq[1]; a[o+2]=a[o+5]=a[o+8]=cq[2]; } else for(var kq=0,o=f*9;kq<3;kq++,o+=3){ var cr=cCol(st,vr,v2,vm,f*3+kq); a[o]=cr[0]; a[o+1]=cr[1]; a[o+2]=cr[2]; } } col.needsUpdate=true; });
    BRAIN_IDS.forEach(function(id){ var r=R[id]; if(r.kind==='cortex' || r.kind==='cover') return; var v=slAct[id]; var c=v==null?NEU:slHeat(v), k=v==null?0:0.25, seen=[];
      r.meshes.forEach(function(m){ if(m.userData.keep || seen.indexOf(m.material)>=0) return; seen.push(m.material); m.material.color.setRGB(c[0],c[1],c[2]); m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k); m.material.userData.seOp=v==null?0.15:0.9; }); });
    return;
  }
  // circuits: a neutral see-through brain with the sleep circuits in color
  cortexMeshes.forEach(function(m){ var col=m.geometry.attributes.color, a=col.array; for(var i=0;i<a.length;i+=3){ a[i]=0.62; a[i+1]=0.68; a[i+2]=0.8; } col.needsUpdate=true; });
  BRAIN_IDS.forEach(function(id){ var r=R[id]; if(r.kind==='cortex' || r.kind==='cover') return; var hi=(id==='thalamus' && (!sel || sel==='sl_thal')) || (id==='hippocampus' && (!sel || sel==='sl_memory')) || (id==='hypothalamus' && (!sel || /sl_(scn|vlpo|orexin|switch)/.test(sel)));
    var c=hi?[0.85,0.82,0.95]:[0.62,0.66,0.75], seen=[];
    r.meshes.forEach(function(m){ if(m.userData.keep || seen.indexOf(m.material)>=0) return; seen.push(m.material); m.material.color.setRGB(c[0],c[1],c[2]); m.material.emissive.setRGB(0,0,0); m.material.userData.seOp=hi?0.35:0.12; }); });
  var with_=(sel && SL[sel] && SL[sel].with)||[], phase=slDay?'day':'night';
  SL_IDS.forEach(function(id){ R[id].meshes.forEach(function(m){ var u=m.userData;
    var on=sel?(sel===id || with_.indexOf(id)>=0):(u.phase==='both' || u.phase===phase), h=hov===id;
    var c=on?u.base:mix(u.base,[0.45,0.48,0.58],0.7); if(h) c=mix(c,[1,1,1],0.3);
    m.material.color.setRGB(c[0],c[1],c[2]); var k=on?(u.kind==='path'?0.85:0.5):0.05; m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k);
    m.material.opacity=on?u.op0:u.op0*(u.kind==='path'?0.12:0.25); m.material.depthWrite=on && u.op0>=1; u.on=on; }); });
}
function slSetTime(t,keepPlay?){
  slT=clamp(t,0,480); if(!keepPlay){ slPlaying=false; slSetPlayIcon(); }
  var st=slStageAt(slT);
  if(st!==slStage){ slStage=st; if(mode==='sleep' && slv==='cycle' && isSL(selected) && R[selected].stage && selected!==SL_STAGE_ID[st]){ selected=SL_STAGE_ID[st]; fillPanel(R[selected]); refreshUI(); } }
  slUpdateBarText();
}
function slSetPlayIcon(){ var b=$('#slPlay'); b.innerHTML=slPlaying?'<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; b.setAttribute('aria-label',slPlaying?'Pause':'Play the night'); }
function slUpdateBarText(){
  var I=SL_INFO[slStage], txt=I.name+'|'+slClock(slT);
  if(txt===slLastTxt) return; slLastTxt=txt;
  $('#slStage').textContent=I.name; $('#slSub').textContent=slClock(slT)+' · '+Math.floor(Math.round(slT)/60)+' h '+(Math.round(slT)%60)+' min into the night';
  var hc=$('#slHyp'); hc.setAttribute('aria-valuenow',String(Math.round(slT))); hc.setAttribute('aria-valuetext',slClock(slT)+', '+I.name);
  $('#slMeters').innerHTML=''; [['Brain waves',I.wave],['Muscles',I.muscle],['Eyes',I.eyes]].forEach(function(x){ var sp=el('span'); sp.appendChild(el('b',null,x[0]+': ')); sp.appendChild(document.createTextNode(x[1])); $('#slMeters').appendChild(sp); });
}
var SL_LV={W:0,REM:1,N1:2,N2:3,N3:4}, SL_SCOL={W:'#ffd166',N1:'#9be7a5',N2:'#4cc9f0',N3:'#4361ee',REM:'#ef476f'}, SL_SCOL_L={W:'#b07d00',N1:'#2f9e4f',N2:'#0b86b5',N3:'#3451d1',REM:'#d43a5f'};
function slDark(){ var t=document.documentElement.getAttribute('data-theme'); return t?t==='dark':!!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
function slCol(s){ return (slDark()?SL_SCOL:SL_SCOL_L)[s]; }
function slFitCanvas(c){ var d=Math.min(2,window.devicePixelRatio||1), w=Math.max(10,c.clientWidth), h=Math.max(10,c.clientHeight); if(c.width!==Math.round(w*d) || c.height!==Math.round(h*d)){ c.width=Math.round(w*d); c.height=Math.round(h*d); } var g=c.getContext('2d'); if(g.setTransform) g.setTransform(d,0,0,d,0,0); return {g:g,w:w,h:h}; }
function slDrawHyp(){
  var c=$('#slHyp'); if(!c || !c.getContext || !c.clientWidth) return; var F=slFitCanvas(c), g=F.g, w=F.w, h=F.h, L=50, top=4, bot=h-16, ph=(bot-top)/4;
  var cs=getComputedStyle(app), ink=cs.getPropertyValue('--muted')||'#888', line=cs.getPropertyValue('--line')||'#ccc';
  g.clearRect(0,0,w,h); g.font='600 10px system-ui, sans-serif'; g.textBaseline='middle';
  ['Wake','REM','N1','N2','N3'].forEach(function(t,i){ var y=top+i*ph; g.fillStyle=ink; g.fillText(t,2,y); g.strokeStyle=line; g.lineWidth=1; g.beginPath(); g.moveTo(L,y); g.lineTo(w-4,y); g.stroke(); });
  var X=function(t){ return L+(w-4-L)*t/480; };
  for(var i=0;i<SL_NIGHT.length;i++){ var s=SL_NIGHT[i][0], a=SL_NIGHT[i][1], b=i+1<SL_NIGHT.length?SL_NIGHT[i+1][1]:480, y=top+SL_LV[s]*ph;
    g.strokeStyle=slCol(s); g.lineWidth=s==='REM'?5:3; g.beginPath(); g.moveTo(X(a),y); g.lineTo(X(b),y); g.stroke();
    if(i+1<SL_NIGHT.length){ var y2=top+SL_LV[SL_NIGHT[i+1][0]]*ph; g.strokeStyle=ink; g.lineWidth=1; g.beginPath(); g.moveTo(X(b),y); g.lineTo(X(b),y2); g.stroke(); } }
  g.fillStyle=ink; g.textBaseline='alphabetic'; [0,120,240,360,480].forEach(function(t,i){ var lab=['11 pm','1 am','3 am','5 am','7 am'][i]; g.textAlign=i===0?'left':(i===4?'right':'center'); g.fillText(lab,X(t),h-3); }); g.textAlign='left';
  var cx=X(slT); g.strokeStyle=cs.getPropertyValue('--ink')||'#fff'; g.lineWidth=2; g.beginPath(); g.moveTo(cx,top-3); g.lineTo(cx,bot+3); g.stroke();
  g.fillStyle=slCol(slStage); g.beginPath(); g.arc(cx,top+SL_LV[slStage]*ph,5,0,Math.PI*2); g.fill();
}
function slEeg(t,s){
  t=Math.abs(t);
  var n=0.5*Math.sin(t*91.3)*Math.sin(t*37.1)+0.5*Math.sin(t*53.7+Math.sin(t*7.3)), P=2*Math.PI;
  if(s==='W') return 0.12*Math.sin(P*20*t)+0.1*Math.sin(P*27*t+1)+0.22*Math.sin(P*10*t)*(0.5+0.5*Math.sin(P*0.2*t))+0.12*n;
  if(s==='N1') return 0.34*Math.sin(P*5*t)+0.18*Math.sin(P*3.1*t+1)+0.08*Math.sin(P*9*t)+0.1*n;
  if(s==='N2'){ var ph=t%5, env=Math.max(0,1-Math.abs(ph-2)/0.6), k=(t%9)-6, kc=0; if(k>0 && k<1.2) kc=-1.1*Math.exp(-Math.pow((k-0.25)/0.12,2))+0.6*Math.exp(-Math.pow((k-0.6)/0.18,2));
    return 0.3*Math.sin(P*5.5*t)+0.12*Math.sin(P*3*t)+0.5*env*env*Math.sin(P*13*t)+kc+0.08*n; }
  if(s==='N3') return 0.72*Math.sin(P*1.1*t)+0.3*Math.sin(P*0.6*t+1)+0.1*Math.sin(P*4*t)+0.07*n;
  var saw=(t%4)<1.3?0.3*(((t*3)%1)*2-1):0; return 0.16*Math.sin(P*7*t)+0.1*Math.sin(P*18*t)+saw+0.12*n;
}
function slDrawEeg(){
  var c=$('#slEEG'); if(!c || !c.getContext || !c.clientWidth) return; slEegKey=slStage; var F=slFitCanvas(c), g=F.g, w=F.w, h=F.h, mid=h/2, span=3;
  var cs=getComputedStyle(app); g.clearRect(0,0,w,h);
  g.fillStyle=cs.getPropertyValue('--muted')||'#888'; g.font='600 10px system-ui, sans-serif'; g.textBaseline='top'; g.fillText('EEG',2,2);
  g.strokeStyle=slCol(slStage); g.lineWidth=1.5; g.beginPath();
  for(var x=34;x<w-2;x++){ var t=slEegT-span+(x-34)/(w-36)*span, y=mid-clamp(slEeg(t,slStage),-1.1,1.1)*h*0.42; if(x===34) g.moveTo(x,y); else g.lineTo(x,y); }
  g.stroke(); g.fillText('3 s',w-22,h-12);
}
function slFrame(dt){
  if(!slBuilt) return;
  if(slv==='cycle'){
    if(slPlaying){ slT+=dt*10; if(slT>=480){ slT=480; slPlaying=false; slSetPlayIcon(); } slSetTime(slT,true); }
    if(signalsOn) slEegT+=dt;
    if(slSigWas!==signalsOn){ slSigWas=signalsOn; slColDirty=true; }
    var tgtA=SL_ACT[slStage], k=1-Math.exp(-dt*3), md=0;
    for(var bi=0;bi<BRAIN_IDS.length;bi++){ var id=BRAIN_IDS[bi], v=tgtA[id]!=null?tgtA[id]:(R[id].kind==='cortex'?SL_ACT.base[slStage]:null); if(v==null) continue; var o=slAct[id]; slAct[id]=o==null?v:o+(v-o)*k; md=Math.max(md,Math.abs(v-slAct[id])); }
    var n3=slAct._n3||0, n3t=slStage==='N3'?1:0; slAct._n3=n3+(n3t-n3)*k; md=Math.max(md,Math.abs(n3t-slAct._n3));
    slMoving=md>0.002 || (signalsOn && slAct._n3>0.05);
    slColT+=dt; if(slColT>0.07 && (slMoving || slColDirty)){ slColT=0; slColDirty=false; applySleepColors(); }
    if(signalsOn || slEegKey!==slStage){ slEegKey=slStage; slDrawEeg(); }
    var hk=Math.round(slT*4)+slStage; if(hk!==slHypKey){ slHypKey=hk; slDrawHyp(); }
  } else if(signalsOn){
    for(var j=0;j<slPaths.length;j++){ var p=slPaths[j]; if(p.userData.on && p.userData.tex) p.userData.tex.offset.x-=dt*p.userData.spd; }
  }
}
function applySleepVis(){ if(!slBuilt) return; slG.visible=(mode==='sleep' && slv==='circuits'); }
function updateSleepStations(taken){
  var lists: any[]=[[slStn,function(st){ return mode==='sleep' && slv==='circuits' && st.id===selected; }],[slStageStn,function(st){ return mode==='sleep' && slv==='cycle' && st.stage===slStage; }]];
  lists.forEach(function(L){ L[0].forEach(function(st){
    if(!showLabels || !L[1](st)){ setLbl(st.el,false); return; }
    if(st.n){ tmpD.copy(camera.position).sub(st.p).normalize(); if(st.n.dot(tmpD)<0.1){ setLbl(st.el,false); return; } }
    tmpV.copy(st.p).project(camera); if(tmpV.z>1){ setLbl(st.el,false); return; }
    var y=(-tmpV.y*0.5+0.5)*H, w=(st.el._w||(st.el._w=st.el.offsetWidth||100))+6, x=lblX(st.el,(tmpV.x*0.5+0.5)*W,y);
    if(y<labTop || y>labBot){ setLbl(st.el,false); return; }
    for(var i=0;i<taken.length;i++){ var t=taken[i]; if(Math.abs(x-t.x)<(w+t.w)/2 && Math.abs(y-t.y)<22){ setLbl(st.el,false); return; } }
    taken.push({x:x,y:y,w:w}); setLbl(st.el,true,x,y); }); });
}
function slPickAt(){
  if(slv==='cycle'){ var hits=rc.intersectObjects(pickables.filter(function(m){ return m.visible; }),false); return hits.length?SL_STAGE_ID[slStage]:null; }
  var h=rc.intersectObjects(slPick.filter(function(m){ return m.visible; }),false); return h.length?h[0].object.userData.region:null;
}
function setSlView(v,keep?){
  if(v===slv) return; slv=v;
  [['#slvCyc','cycle'],['#slvCir','circuits']].forEach(function(b){ var on=b[1]===v; $(b[0]).classList.toggle('on',on); $(b[0]).setAttribute('aria-selected',on?'true':'false'); });
  app.classList.toggle('slv-cycle',v==='cycle'); app.classList.toggle('slv-circuits',v==='circuits');
  setSLAnchors();
  if(!keep && isSL(selected) && R[selected].lv!==v){ selected=null; panel.classList.remove('open'); app.classList.remove('panel-open'); }
  setHover(null); applyVisibility(); refreshUI(); layout(); slDrawHyp(); slEegKey=''; slColDirty=true;
  if(keep) return;
  if(sideLayout()) select(SL_OVER[v]); else resetView();
}
function slSetDay(d){ slDay=d; $('#slDay').classList.toggle('on',d); $('#slNight').classList.toggle('on',!d); $('#slDay').setAttribute('aria-selected',d?'true':'false'); $('#slNight').setAttribute('aria-selected',d?'false':'true');
  $('#slCirT').textContent=d?'Day: the wake circuits are on':'Night: the sleep switch is on';
  $('#slCirS').textContent=d?'Arousal system and orexin keep the cortex awake; light sets the body clock; sleep pressure builds.':'The VLPO turns the arousal system off; melatonin rises; memories replay; waste may be cleared; REM comes in cycles.';
  applyColors(); }
function sleepFocus(r){
  if(r.stage) return;
  var v=r.view||{az:20,el:12}, at=r.at?new THREE.Vector3(r.at[0],r.at[1],r.at[2]):BRAIN_C;
  tgt.az=tgt.az+wrap(v.az*Math.PI/180-tgt.az); tgt.el=v.el*Math.PI/180; tgt.zoom=r.zoom||1; CENTER_T.copy(at);
}
function enterSleep(){
  buildSleep(); slXrayBefore=xray; xrayTo(true);
  slbar.hidden=false; app.classList.add('bar-sl'); app.classList.toggle('slv-cycle',slv==='cycle'); app.classList.toggle('slv-circuits',slv==='circuits');
  slAct={}; slSetPlayIcon(); slLastTxt=''; slSetTime(slT,true); slSetDay(slDay); setSLAnchors();
  app.style.setProperty('--dbh',slbar.offsetHeight+'px');
}
function leaveSleep(){ slPlaying=false; xrayTo(slXrayBefore); slbar.hidden=true; app.classList.remove('bar-sl','slv-cycle','slv-circuits'); }
function fillSleep(r){
  var d=SL[r.id]||{}, tree=$('#pTree'); tree.hidden=false;
  if(d.stats){ var fx=el('div','facts'); d.stats.forEach(function(s){ var c=el('div'); c.appendChild(el('b',null,s[0])); c.appendChild(el('span',null,s[1])); fx.appendChild(c); }); tree.appendChild(fx); }
  senseList('What it does',r.funcs);
  if(d.how) senseList('How it works',d.how,/^sl_(night|rem|n3|switch|pineal|scn|glymph|memory)$/.test(r.id));
  if(d.deep) senseList('A deeper look',d.deep);
  if(d.reflect){ tree.appendChild(el('h3',null,'Rest as a gift')); d.reflect.forEach(function(t){ tree.appendChild(el('p','dmg',t)); }); }
  if(SL_OVERS.indexOf(r.id)>=0){
    thChips(r.id==='sl_night'?'The stages':'The circuits',SL_IDS.filter(function(id){ return R[id].lv===r.lv && id!==r.id; }));
    thChips(r.id==='sl_night'?'How sleep is controlled':'A night of sleep',d.rel||[]);
    var vs=SL_VERSE[r.id]; if(vs){ var q=el('div','verse',vs[0]); q.appendChild(el('small',null,vs[1])); tree.appendChild(q); }
  } else { var rel=(d.rel||[]).slice(); if(rel.indexOf(SL_OVER[r.lv])<0) rel.push(SL_OVER[r.lv]); thChips('Related parts',rel); }
}
$('#slvCyc').addEventListener('click',function(){ setSlView('cycle'); });
$('#slvCir').addEventListener('click',function(){ setSlView('circuits'); });
$('#slPlay').addEventListener('click',function(){ if(slT>=480) slT=0; slPlaying=!slPlaying; slSetPlayIcon(); kick(); });
$('#slInfo').addEventListener('click',function(){ select(SL_STAGE_ID[slStage]); });
$('#slDay').addEventListener('click',function(){ slSetDay(true); });
$('#slNight').addEventListener('click',function(){ slSetDay(false); });
(function(){ var c=$('#slHyp'), drag=false;
  function at(e){ var r=c.getBoundingClientRect(), L=50; slSetTime((e.clientX-r.left-L)/Math.max(1,r.width-4-L)*480); slDrawHyp(); kick(); }
  c.addEventListener('pointerdown',function(e){ drag=true; if(c.setPointerCapture) c.setPointerCapture(e.pointerId); at(e); });
  c.addEventListener('pointermove',function(e){ if(drag) at(e); });
  if(window.matchMedia){ var mq=matchMedia('(prefers-color-scheme: dark)'), f=function(){ slHypKey=''; slEegKey=''; if(slBuilt && mode==='sleep'){ slDrawHyp(); slDrawEeg(); } }; if(mq.addEventListener) mq.addEventListener('change',f); else if(mq.addListener) mq.addListener(f); }
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){ c.addEventListener(t,function(){ drag=false; }); });
  c.addEventListener('keydown',function(e){ var d={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10,PageUp:60,PageDown:-60}[e.key]; if(e.key==='Home') d=-slT; if(e.key==='End') d=480-slT; if(d==null) return; e.preventDefault(); e.stopPropagation(); slSetTime(slT+d); slDrawHyp(); kick(); });
})();

/* ------------------------------------------------------------ consciousness and the brain */
var CS={
 cs_states:{stats:[['2','dimensions: wakefulness and awareness'],['~40%','of “vegetative” diagnoses wrong in careful studies'],['0.31','complexity line (PCI)']],
  how:['Wakefulness comes from the brainstem arousal system, which switches the cortex on through the thalamus and hypothalamus.',
   'Awareness needs the cortex to be switched on and richly connected: many regions working together while each still does something different.',
   'Every day we move through states: awake, drowsy, dreaming and deep sleep. Medicine and injury can push the brain into others.',
   'The map below places each state by its wakefulness (left to right) and awareness (bottom to top).'],
  deep:['Scientists look for the “neural correlates of consciousness”: the smallest set of brain activity that goes along with a particular experience.',
   'Leading theories disagree on where and how. Global workspace theory stresses broadcasting through frontal and parietal hubs; integrated information theory stresses the richly interconnected posterior cortex. Both are still being tested.',
   'Consciousness is not the same as attention or intelligence: much clever processing happens without awareness, and awareness can be simple, like a single color.'],
  rh:'Body, mind and soul',
  reflect:['Neuroscience can show which brain activity goes along with experience, but has not explained why there is an inner experience at all. Philosophers call this the hard problem of consciousness. Scripture describes a person as more than matter: dust of the ground given the breath of life by God.',
   'The brain is the God-given instrument through which we experience, think and act in this life. Studying it with care, and caring for it, honors the One who made it.'],
  terms:[['Wakefulness','Being switched on: eyes open and sleep–wake cycles running.'],['Awareness','Having experience: of the world, of one’s body and thoughts, and of oneself.'],
   ['Subjective experience','What something is like for the person: the redness of red, the taste of bread, the sting of a cut.'],
   ['Neural correlates of consciousness','The smallest set of brain activity that reliably goes along with a particular conscious experience.'],
   ['Disorders of consciousness','Coma, unresponsive wakefulness and the minimally conscious state, usually after severe brain injury.'],
   ['The hard problem','The question of why any brain activity is accompanied by inner experience at all.']],
  theories:[['Global workspace','#ffd60a','Bernard Baars, 1988; Stanislas Dehaene','Information becomes conscious when it ignites a brain-wide “workspace” in frontal and parietal hubs and is broadcast to memory, language and planning.','Late, all-or-none ignition and the P3b wave.'],
   ['Integrated information','#ff8c42','Giulio Tononi, 2004','Consciousness is how much a system’s parts are joined into one whole while each still does something different. It points to the richly linked back of the cortex.','Complex, integrated echoes after a zap (PCI).'],
   ['Recurrent processing','#2ec4b6','Victor Lamme, 2000s','Feedback loops within the sensory cortex are enough for experience; broadcasting to the front of the brain is needed only to report it.','Feedback from about 100 milliseconds onward.'],
   ['Higher-order theories','#b388ff','David Rosenthal; Hakwan Lau','A state becomes conscious when the brain, mainly the prefrontal cortex, represents itself as being in that state.','Confidence and metacognition.'],
   ['Predictive processing','#4cc9f0','Karl Friston, Anil Seth, Andy Clark','The brain constantly predicts its input; experience reflects its best guesses, corrected by prediction errors. It is a broad framework rather than a complete theory.','Responses to the unexpected.']],
  theoryNote:'In 2025 a large team published, in the journal Nature, a head-to-head test of the global workspace and integrated information theories, with predictions agreed in advance. The results supported parts of each, and challenged key predictions of both: the ignition expected in the prefrontal cortex when a picture disappeared was not found, and neither was the lasting synchrony within the back of the cortex that integrated information theory predicted. The search continues.',
  mile:[['1846','Ether anesthesia is first shown in public, in Boston.'],['1929','Hans Berger publishes the first human EEG recordings.'],['1949','Moruzzi and Magoun discover the brainstem arousal system.'],['1953','REM sleep is discovered.'],
   ['1974','The Glasgow Coma Scale is published.'],['1981','Roger Sperry shares a Nobel Prize for split-brain research.'],['1988','Global workspace theory is proposed.'],['2001','The default mode network is named.'],['2002','The minimally conscious state is defined.'],
   ['2004','Integrated information theory is proposed.'],['2006','The “imagine playing tennis” study finds hidden awareness.'],['2013','The zap-and-zip complexity index is published.'],['2024','About 1 in 4 unresponsive patients are found to respond covertly.'],['2025','Two leading theories are tested head to head.']],
  myths:[['People in a coma are just deeply asleep.','Sleep is natural, cycles through stages and ends when you are woken. A person in a coma cannot be woken, even by strong stimulation, because the systems that switch the brain on are injured or suppressed.'],
   ['Anesthesia is simply a very deep sleep.','Anesthesia is a controlled, medicine-induced state. It shares some slow rhythms with deep sleep, but it works through different mechanisms, and noise or touch will not wake you from it.'],
   ['If someone cannot respond, they cannot be aware.','Brain scans and EEG show that some patients who cannot move are aware. That is why careful, repeated testing matters.']],
  rel:['cs_moment','cs_networks','cs_origin','cs_mind']},
 cs_origin:{stats:[['~86 billion','neurons in the brain'],['~0.3 s','for a sight to reach awareness'],['3','layers: power, contents, self']],
  how:['The power switch: the upper brainstem and the thalamus keep the cortex switched on. Without them there is no experience at all.',
   'The contents: specialized areas of the cortex supply what the experience is about: colors, faces, sounds, words and touch.',
   'Binding: loops with the thalamus and links between areas join these pieces into one scene.',
   'The self: areas that read the body and reflect on oneself add the sense that it is I who see, feel and choose.'],
  deep:['Scientists separate the level of consciousness (how awake and aware someone is) from its contents (what they are aware of). The States view explores levels; this view explores where contents and the self come from.',
   'Most of the brain’s work never becomes conscious: keeping balance, adjusting the heartbeat, working out grammar. Awareness seems to be kept for information that needs to be shared, remembered, reported or used in a flexible choice.',
   'The cerebellum holds about four out of five of the brain’s neurons, yet damage to it affects coordination, not awareness. Consciousness depends on how the brain is organized and connected, not simply on how many neurons it has.'],
  terms:[['Consciousness','Inner experience: what it is like to see, hear, feel and think.'],['Level of consciousness','How awake and aware a person is, from coma to fully alert.'],
   ['Contents of consciousness','What a person is aware of at a given moment: a sound, a face, a memory.'],['Enabling conditions','The brain activity that must be working for any experience at all, such as the brainstem arousal system.'],
   ['Binding problem','The question of how features handled in different areas are joined into one experience.'],['Agency','The sense of being the one who chooses and acts.'],
   ['Qualia','A philosopher’s word for the qualities of experience, such as how red looks or how coffee tastes.']],
  myths:[['There is one spot in the brain where consciousness happens.','Many areas contribute. A power switch in the brainstem and thalamus makes experience possible, the cortex supplies its contents, and their connections bind it together.'],
   ['The more neurons an area has, the more it adds to awareness.','The cerebellum holds most of the brain’s neurons, but losing it does not take away awareness. What matters is how areas are organized and connected.'],
   ['Brain scans can read your private thoughts.','Researchers can decode limited information, such as which of two imagined tasks a person is doing or the gist of a story they are hearing, but only after long training in the scanner and with the person’s cooperation. Private thoughts cannot be read at will.']],
  mile:[['2nd century','Galen links mental powers to the brain and its fluid-filled ventricles.'],['1649','René Descartes names the pineal gland as the place where soul and body meet.'],['1861','Paul Broca links speech to a small area of the left frontal lobe.'],
   ['1870','Fritsch and Hitzig find that stimulating the cortex moves the body.'],['1950s','Wilder Penfield maps the cortex by gentle stimulation during surgery.'],['1983','Benjamin Libet times the brain’s build-up to a movement against the feeling of deciding.'],
   ['1990','Francis Crick and Christof Koch call for a search for the neural correlates of consciousness.'],['1995','David Chalmers names the hard problem of consciousness.'],['1997','The fusiform face area is identified.'],
   ['2002','Stimulating the temporoparietal junction triggers an out-of-body experience.'],['2016','Strokes that cause coma are traced to one small area of the upper pons.']],
  rh:'A Christian view',
  reflect:['Scripture says we are “fearfully and wonderfully made” (Psalm 139:14), body and soul together. The brain is part of that design: through it we see, think, love and pray in this life.',
   'Science can trace how experience depends on the brain. The fact that there is an inner life at all, a self that knows and chooses, fits the biblical picture of people made in the image of God (Genesis 1:27), who are more than the sum of their parts.'],
  rel:['cs_states','cs_moment','cs_networks','cs_mind']},
 cs_power:{stats:[['1949','arousal system discovered'],['1','small area of the pons linked to coma'],['2','routes up to the cortex']],
  how:['Neurons in the upper pons and midbrain send rising signals using several messenger chemicals.','Some reach the central nuclei of the thalamus, which relay them across the cortex.',
   'Others pass through the hypothalamus and basal forebrain straight to the cortex.','With the cortex switched on, its regions can work together and experience becomes possible.'],
  deep:['This is why consciousness is said to have a level and contents. The power switch sets the level. It does not decide what you are aware of.',
   'In 2007, electrical stimulation of the central thalamus helped a man in a minimally conscious state, six years after a brain injury, to name objects and eat by mouth more often. Treatments like this are still experimental.',
   'Many anesthetic drugs quiet this system and the thalamus, which is part of how they switch off awareness.'],
  rh:'A Christian view', reflect:['A tiny area at the base of the brain can wake the whole mind or let it fall silent. It is a picture of how we depend, moment by moment, on the One who gives life: “For in him we live, and move, and have our being” (Acts 17:28).'],
  rel:['cs_aras','cs_cthal','cs_content']},
 cs_content:{stats:[['30+','visual areas mapped'],['1997','face area identified'],['1','feature can be lost alone']],
  how:['Signals from the senses reach primary areas: vision at the back, hearing at the side and touch along the top.','From there they spread to specialized areas that pick out color, motion, faces, words and places.',
   'Activity in each area goes along with the matching experience. When one is damaged, that part of experience can disappear.','Frontal areas can use and report the contents, but many scientists think the experience itself is shaped mostly toward the back of the brain.'],
  deep:['When the same picture is sometimes seen and sometimes missed, activity in these specialized areas rises and falls with what the person reports seeing.',
   'Damage to one area usually removes one feature. People with achromatopsia still see shape and motion; they simply see no color.',
   'People who are blind from birth use their visual cortex when reading Braille by touch, which shows how flexibly the cortex can be used.'],
  tryit:'Stare at the center of a brightly colored picture for about 30 seconds, then look at a white wall. You will see an afterimage in the opposite colors: red turns to green and blue to yellow. The color you now see is not on the wall. Your own visual system is producing it.',
  rh:'A Christian view', reflect:['Every color, sound and taste we experience comes through senses God designed. “The hearing ear, and the seeing eye, the LORD hath made even both of them” (Proverbs 20:12).'],
  rel:['cs_sweep','cs_hotzone','cs_blind']},
 cs_unity:{stats:[['~40','waves a second (gamma) linked to binding'],['~200 million','fibers joining the two halves'],['1','unified scene']],
  how:['Each feature of an object is handled in its own area: shape in one, color in another, motion in a third.','The thalamus sits at the center of two-way loops with nearly every area of the cortex.',
   'Neurons that respond to the same object tend to fire in step, often in fast gamma rhythms.','Long fibers, including the corpus callosum, link the two halves so that the left and right sides of the world join into one view.'],
  deep:['Binding sometimes fails. Glance very briefly at a red X and a blue O, and you may report a blue X. These “illusory conjunctions”, studied by Anne Treisman, show that features must be actively joined.',
   'Whether firing in step truly causes binding, or only goes along with it, is still debated.'],
  rh:'A Christian view', reflect:['Out of many parts the brain gives one experience, and out of many members God makes one body. “For as the body is one, and hath many members, and all the members of that one body, being many, are one body: so also is Christ” (1 Corinthians 12:12).'],
  rel:['cs_thalcx','cs_claustrum','cs_split']},
 cs_self:{stats:[['1998','rubber hand illusion reported'],['2002','out-of-body experience triggered'],['3','layers: body, place, story']],
  how:['The insula builds a map of the body’s inner state: heartbeat, breathing, temperature and gut feelings.','Premotor and parietal areas combine sight, touch and the sense of position to decide which body is yours.',
   'The temporoparietal junction helps place your point of view inside that body.','Midline areas, part of the default mode network, support your memories and thoughts about who you are.'],
  deep:['The sense of self is usually seamless, but it can be gently disturbed in the lab, which shows that the brain is actively building it.',
   'People with severe amnesia who lose most memories of their past still know that they are themselves. The sense of being a self does not rest on any one memory.'],
  tryit:'With a partner: hide one of your hands behind a screen and place a rubber glove or fake hand in front of you. Your partner strokes the hidden hand and the fake hand at the same moments with two small brushes. After a little while many people feel the touch on the fake hand, and some feel that it is their own. Stroking out of step breaks the illusion.',
  rh:'A Christian view', reflect:['God knows each person fully, from the inside: “O LORD, thou hast searched me, and known me. Thou knowest my downsitting and mine uprising, thou understandest my thought afar off” (Psalm 139:1–2).'],
  rel:['cs_dmn','cs_sal','cs_meta']},
 cs_will:{stats:[['~0.5 s','brain build-up before a free movement'],['~0.2 s','felt decision before moving'],['1983','Libet’s experiment']],
  how:['In Benjamin Libet’s experiment, people flexed a wrist whenever they chose and noted on a fast clock when they first felt the urge.','A slow build-up of brain activity, the readiness potential, began about half a second before the movement.',
   'People reported the urge only about a fifth of a second before moving.','Some concluded that the brain decides before we do, but later research has questioned that reading.'],
  deep:['In 2012, Aaron Schurger and colleagues showed that the readiness potential may largely reflect random ups and downs of brain activity that tip a movement over a threshold, rather than a hidden decision already made.',
   'Libet’s task involved trivial, arbitrary flicks of the wrist. Choices that matter, weighed against reasons and values, may work differently: a 2019 study found the readiness potential was much weaker or absent for meaningful decisions.',
   'Libet himself believed people could still “veto” an urge in the last moments before acting.'],
  rh:'A Christian view', reflect:['Scripture treats people as responsible for their choices and calls them to choose well: “choose you this day whom ye will serve; … but as for me and my house, we will serve the LORD” (Joshua 24:15).'],
  rel:['cs_meta','cs_cen','cs_covert']},
 cs_seat:{stats:[['1649','Descartes and the pineal gland'],['1950s','Penfield’s central core'],['1990','search for neural correlates']],
  how:['Ancient and medieval thinkers placed mental powers in the brain’s fluid-filled ventricles.','Descartes chose the pineal gland as the meeting point of soul and body.',
   'Penfield, after stimulating the cortex of hundreds of awake patients, proposed a central core in the upper brainstem and thalamus.','Today researchers debate a “hot zone” at the back of the cortex against networks that include the front.'],
  deep:['Penfield noticed that stimulating the cortex could bring back sounds, scenes or movements, but it never made a patient believe or decide something. When he made a patient’s hand move, the patient said: “I didn’t do that. You did.”',
   'Experience depends on many areas working together, which may be why no single seat has been found.'],
  rh:'A Christian view', reflect:['Scripture speaks of the deepest life of a person as the heart: the inner self that thinks, feels and chooses. “Keep thy heart with all diligence; for out of it are the issues of life” (Proverbs 4:23).'],
  rel:['cs_hard','cs_power','cs_hotzone']},
 cs_hard:{stats:[['1995','hard problem named'],['1975','Penfield’s The Mystery of the Mind'],['Open','question in science today']],
  how:['The “easy” problems: explaining how the brain sees, remembers, focuses and reports. They are hard in practice, but science knows how to tackle them.',
   'The hard problem: why any of this processing is accompanied by inner experience at all.','Brain maps show what goes along with experience. By themselves they do not explain why it is felt.'],
  deep:['Thought experiments sharpen the question. Imagine a scientist who knows every physical fact about color vision but has lived all her life in a black-and-white room. On first seeing red, she seems to learn something new (Frank Jackson, 1982).',
   'Christian thinkers describe the link between soul and body in different ways, but they agree that a person is a whole, embodied creature made in God’s image. The mind’s dependence on the brain in this life does not reduce a person to a machine.',
   'Because brain injury and illness can change how a person thinks and acts, caring for the brain and body is part of caring for the whole person.'],
  rh:'A Christian view', reflect:['Scripture says people were formed of “the dust of the ground” and given “the breath of life” by God (Genesis 2:7). The hard problem is a reminder that the inner life is real, and that we are more than the sum of our parts.',
   'Our understanding now is partial, but not forever: “For now we see through a glass, darkly; but then face to face: now I know in part; but then shall I know even as also I am known” (1 Corinthians 13:12).'],
  rel:['cs_seat','cs_self','cs_will']},
 cs_mind:{stats:[['~86 billion','neurons'],['~100 trillion','synapses'],['5','levels from molecules to mind']],
  how:['Molecules: chemical messengers carry signals across synapses, and learning changes their strength.',
   'Neurons: each cell adds up its inputs and fires, or stays quiet.',
   'Circuits: small teams of neurons do specific jobs, such as mapping places or choosing actions.',
   'Networks: distant circuits join into brain-wide teams for attention, memory and control.',
   'The whole mind: all of these work together in one person who perceives, understands and chooses.'],
  deep:['Each level depends on the one below, but it cannot simply be read off from it. Knowing every chemical in a synapse does not tell you what a person is thinking, just as knowing the ink does not tell you the meaning of a letter.',
   'Higher levels also shape lower ones. A decision to practice the piano changes which synapses strengthen; a calming thought changes the body’s stress hormones.',
   'The brain is busy all the time. Even at rest it uses almost as much energy as during a demanding task, organizing memories and preparing for what comes next.'],
  terms:[['Mind','Everything we do inwardly: perceiving, remembering, imagining, feeling, reasoning and choosing.'],['Neurotransmitter','A chemical messenger released at a synapse.'],
   ['Synapse','The tiny junction where one neuron passes a signal to another.'],['Circuit','A small team of linked neurons that does a particular job.'],
   ['Network','A set of distant brain regions that work together.'],['Plasticity','The brain’s ability to change its connections with experience.'],
   ['Prediction error','The difference between what the brain expected and what actually happened.'],['Emergence','When a whole has properties or abilities that its parts, taken one by one, do not have.']],
  myths:[['We only use 10 percent of our brains.','Brain scans show activity throughout the brain over a day, and damage to almost any area causes some loss. The brain is too costly in energy to carry unused parts.'],
   ['People are either “left-brained” or “right-brained”.','The two halves have some specializations, such as language mostly on the left, but large studies have found no evidence that people rely on one half more than the other overall.'],
   ['The adult brain cannot change.','Plasticity continues throughout life. Adults learn new skills and languages, and the brain can reorganize after injury, though more slowly than in childhood.'],
   ['Listening to classical music makes babies smarter.','The 1993 “Mozart effect” study tested college students and found only a brief improvement on one type of puzzle. Later studies largely failed to confirm even that.']],
  mile:[['1873','Camillo Golgi’s staining method makes individual neurons visible.'],['1888','Santiago Ramón y Cajal shows that the brain is made of separate cells.'],
   ['1921','Otto Loewi shows that nerves signal with chemicals.'],['1949','Donald Hebb proposes that connections strengthen when neurons fire together.'],
   ['1952','Hodgkin and Huxley explain how neurons fire electrical spikes.'],['1971','Place cells are discovered in the hippocampus.'],
   ['1973','Long-term strengthening of synapses (LTP) is discovered.'],['1997','Dopamine is shown to signal reward prediction errors.'],
   ['2005','Grid cells and “concept cells” are reported.'],['2024','A complete wiring map of an adult fruit fly brain, about 140,000 neurons, is published.']],
  rh:'A Christian view',
  reflect:['Scripture calls us to love God “with all thy mind” (Mark 12:30). The mind is a gift to be used, trained and offered back to God, not merely a machine to be explained.',
   'Every level of the brain shows remarkable order, from the chemistry of a synapse to networks spanning the whole brain. Christians see in that order the work of a wise Creator, and in the person who thinks, loves and chooses, a being made in His image.'],
  rel:['cs_origin','cs_networks','cs_moment']},
 cs_lvmol:{stats:[['~100 trillion','synapses'],['100+','known chemical messengers'],['~1 ms','to cross a synapse']],
  how:['A spike reaches the end of the axon.','Tiny packets release neurotransmitter into the synaptic gap.','The molecules fit receptors on the next neuron like keys in locks, opening channels that excite or calm it.','The messenger is quickly cleared away or recycled, ready for the next signal.'],
  deep:['In 1973, Tim Bliss and Terje Lømo found that bursts of activity could strengthen synapses in the hippocampus for hours or longer. This long-term potentiation is a leading model of how memories are stored.',
   'A single synapse is unreliable, often failing to release its messenger. Reliable thought comes from many synapses working together.'],
  rh:'A Christian view', reflect:['The chemistry of every synapse is finely balanced. “O LORD, how manifold are thy works! in wisdom hast thou made them all: the earth is full of thy riches” (Psalm 104:24).'],
  rel:['cs_lvneu','cs_learn','cs_aras']},
 cs_lvneu:{stats:[['~86 billion','neurons'],['1,000s','connections each'],['~120 m/s','fastest signals']],
  how:['Signals arrive on the branching dendrites.','The cell body adds up the excitement and calming.','If the total crosses a threshold, a spike races down the axon.','At the end, the spike releases messengers to the next neurons.'],
  deep:['Neurons are supported by glial cells, which insulate axons with myelin, feed neurons, clear waste and even help to shape synapses.',
   'Information is carried not only by how often neurons fire but also by their precise timing, and by which neurons fire together.'],
  rh:'A Christian view', reflect:['Each of us was carefully formed: “Thine eyes did see my substance, yet being unperfect; and in thy book all my members were written, which in continuance were fashioned, when as yet there was none of them” (Psalm 139:16).'],
  rel:['cs_lvmol','cs_lvcir','cs_mind']},
 cs_lvcir:{stats:[['1971','place cells found'],['2005','grid cells found'],['2014','Nobel Prize']],
  how:['Excitatory neurons pass a signal forward.','Calming (inhibitory) neurons sharpen it and keep activity in check.','Loops send the result back, so the circuit can hold, compare or repeat information.','The circuit’s output becomes input for other circuits.'],
  deep:['The cortex is built from repeating layers and columns. The same basic circuit design, used in different places with different inputs, can handle vision, touch, language or planning.',
   'During sleep, hippocampal circuits replay the day’s paths in fast-forward, which helps store them as memories.'],
  rh:'A Christian view', reflect:['Small teams do what one alone cannot. “And if one prevail against him, two shall withstand him; and a threefold cord is not quickly broken” (Ecclesiastes 4:12).'],
  rel:['cs_lvneu','cs_lvnet','cs_auto']},
 cs_lvnet:{stats:[['4+','major networks'],['100,000+ km','of wiring'],['~200 million','fibers joining the two halves']],
  how:['Long white-matter fibers link distant regions.','Regions that work together tend to rise and fall in activity together.','Shared rhythms help them time their signals.','Hubs, such as the parietal and prefrontal cortex, connect several networks.'],
  deep:['Brain networks are “small-world”: most connections are local, but a few long links let any region reach any other in a few steps, like a well-planned road system.',
   'See the Networks of the mind view for the default mode, executive, salience and attention networks in detail.'],
  rh:'A Christian view', reflect:['Many parts, each with its own role, working as one: “For as we have many members in one body, and all members have not the same office: So we, being many, are one body in Christ, and every one members one of another” (Romans 12:4–5).'],
  rel:['cs_networks','cs_dmn','cs_lvall']},
 cs_lvall:{stats:[['1','person'],['Many','abilities working at once'],['~20%','of the body’s energy']],
  how:['Senses bring in information, which attention filters.','Memory supplies what it means and what happened before.','Emotion signals what matters, and reasoning weighs the options.','A choice is made and carried out, and the result is learned from.'],
  deep:['The mind is shaped by the body: hunger, tiredness and illness change how we think, and posture, breathing and exercise can change how we feel.',
   'The mind is also shaped by others. Language, culture and relationships fill our minds with words, ideas and examples we could never have invented alone.'],
  tryit:'Read this: “The cat sat on the …”. Your mind probably supplied “mat” before you reached the end. In that moment, vision, language, memory and prediction all worked together, at every level from molecules to networks.',
  rh:'A Christian view', reflect:['The whole person is called to love God: “And thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy mind, and with all thy strength: this is the first commandment” (Mark 12:30).'],
  rel:['cs_emerge','cs_feel','cs_origin']},
 cs_predict:{stats:[['1997','reward prediction error shown'],['1999','self-tickling delay study'],['~0.1 s','delays the brain makes up for']],
  how:['Higher areas send predictions down to lower ones.','Lower areas compare them with what the senses report.','Only the mismatch, the prediction error, is passed back up.','The brain updates its model, so next time it predicts better.'],
  deep:['Dopamine neurons fire more when a reward is better than expected, less when it is worse, and hardly change when it is exactly as expected. In 1997 Wolfram Schultz and colleagues showed that this matches a prediction error used for learning.',
   'Signals from the senses take time to process, so the brain partly predicts the present. This is how a batter can hit a fast ball.'],
  tryit:'Look at the inside of a hollow mask, or search for a picture of the “hollow mask illusion”. The face seems to bulge outward even though it is hollow. Your brain strongly expects faces to stick out, and that prediction wins over the evidence.',
  rh:'A Christian view', reflect:['We plan and predict, but our future rests with God: “A man’s heart deviseth his way: but the LORD directeth his steps” (Proverbs 16:9).'],
  rel:['cs_recur','cs_learn','cs_cbl']},
 cs_learn:{stats:[['1949','Hebb’s rule'],['1973','LTP discovered'],['2000','taxi driver study']],
  how:['Practice makes the same neurons fire together again and again.','Their synapses strengthen and new connections can grow.','Unused connections weaken and may be pruned.','With sleep, new memories are replayed and made more stable.'],
  deep:['Donald Hebb proposed in 1949 that connections strengthen when one neuron repeatedly helps to fire another. The neuroscientist Carla Shatz later summed this up as “cells that fire together wire together”.',
   'A child’s brain makes far more synapses than it keeps; during childhood and adolescence many are pruned, leaving the connections that are used.',
   'Fatty myelin insulation on axons keeps developing into the mid-twenties, especially in the prefrontal cortex, speeding up signals.'],
  rh:'A Christian view', reflect:['What we practice shapes who we become: “Train up a child in the way he should go: and when he is old, he will not depart from it” (Proverbs 22:6).'],
  rel:['cs_lvmol','cs_auto','cs_predict']},
 cs_auto:{stats:[['Most','processing happens without awareness'],['~40%','of daily actions are habits (one estimate)'],['2','systems: effortful and automatic']],
  how:['A new task is handled slowly by the prefrontal cortex, with full attention.','With repetition, the basal ganglia link the situation to the action.','The cerebellum fine-tunes the timing.','The skill becomes automatic, leaving attention free.'],
  deep:['Psychologists often describe two modes of thinking: fast, automatic and intuitive, and slow, effortful and deliberate. Both are needed, and good judgment knows when to slow down.',
   'Breaking a habit is easier when you change the situation that triggers it and practice a new response in its place.'],
  rh:'A Christian view', reflect:['Good habits are trained by practice: “But strong meat belongeth to them that are of full age, even those who by reason of use have their senses exercised to discern both good and evil” (Hebrews 5:14).'],
  rel:['cs_lvcir','cs_learn','cs_cbl']},
 cs_feel:{stats:[['1994','Descartes’ Error published'],['2','almond-shaped amygdalae'],['~0.1 s','for the amygdala to react to a threat']],
  how:['The amygdala quickly flags something that may matter, such as a threat.','The insula reports changes in the body: a racing heart, a tight stomach.','The ventromedial prefrontal cortex weighs these feelings against goals and past outcomes.','The prefrontal cortex can reframe the situation and calm the reaction.'],
  deep:['In a card game designed in 1994, healthy people began to avoid risky decks, and their skin showed signs of stress before risky choices, even before they could say why. Patients with ventromedial prefrontal damage kept choosing badly.',
   'Naming a feeling, such as “I feel anxious”, has been found in brain scans to reduce amygdala activity.'],
  rh:'A Christian view', reflect:['Emotions are part of how God made us, and they can be guided well: “Be ye angry, and sin not: let not the sun go down upon your wrath” (Ephesians 4:26).'],
  rel:['cs_sal','cs_meta','cs_lvall']},
 cs_emerge:{stats:[['5','levels, each built on the one below'],['0','neurons that understand a joke'],['1','person who does']],
  how:['At each level, parts combine into something with new abilities: molecules into neurons, neurons into circuits, circuits into networks.',
   'The higher level can be studied in its own terms: we speak of memories and choices, not just of spikes.',
   'Scientists call this emergence. It describes how the levels relate.',
   'Whether emergence also explains inner experience, meaning and free choice is still deeply debated.'],
  deep:['Some examples of emergence are simple: a flock of birds turns as one without a leader, and water is wet although no single molecule is. The mind seems to be far more than these, because it understands, values and knows itself.',
   'Christian thinkers describe the relation of soul and body in different ways. They agree that the brain is truly involved in every thought, and that a person is nevertheless more than a mechanism: a whole, created being, able to know truth and to love.'],
  rh:'A Christian view', reflect:['The order at every level of the brain points beyond itself: “And he is before all things, and by him all things consist” (Colossians 1:17).',
   'Our minds can grasp truth because they were made by the One who is Truth. That is why it makes sense to study the brain carefully, and to give thanks for it.'],
  rel:['cs_hard','cs_seat','cs_lvall']},
 cs_aras:{stats:[['1949','discovered by Moruzzi and Magoun'],['5+','messenger chemicals'],['2','routes to the cortex']],
  how:['Clusters of neurons in the midbrain and upper pons make acetylcholine, noradrenaline, serotonin, dopamine and glutamate.',
   'One route climbs to the thalamus, opening its gates to the cortex.',
   'A second route runs through the hypothalamus and basal forebrain straight to the cortex.',
   'Together they keep the cortex in its fast, waking pattern of activity.'],
  deep:['The arousal system is turned down at night by sleep-promoting neurons in the hypothalamus, and turned up by orexin neurons, light and stress.','Many sedating medicines, such as older antihistamines, work by blocking one of its messengers, histamine.'],
  with:['cs_cthal'], rel:['cs_cthal','cs_coma','cs_uws']},
 cs_cthal:{stats:[['2','thalami, one on each side'],['2007','landmark thalamic stimulation study'],['~40 Hz','gamma loops with the cortex']],
  how:['The intralaminar nuclei receive input from the brainstem arousal system.','They send wide connections to the frontal cortex and the striatum.','Thalamus–cortex loops keep the cortex active and tie distant areas together in time.'],
  deep:['Under anesthesia, activity in the thalamus drops sharply; as people regain consciousness, thalamus–cortex connections recover.','Researchers are testing ultrasound and electrical stimulation of the thalamus to help people with disorders of consciousness.'],
  with:['cs_aras'], rel:['cs_aras','cs_mcs','cs_thalcx']},
 cs_pci:{stats:[['0.31','line between conscious and unconscious'],['~0.5','typical when awake'],['~0.2','in deep sleep']],
  how:['A coil held over the scalp sends a brief magnetic pulse that gently stirs a small patch of cortex.','EEG records how the rest of the brain answers over the next few hundred milliseconds.','The pattern of the echo across space and time is compressed. A pattern that cannot be compressed much is complex: both widespread and varied.','Conscious brains score high; dreamless sleep and most anesthesia score low.'],
  deep:['The idea comes from integrated information theory: consciousness needs a system that is both unified (integrated) and rich in different possible states (differentiated).','Ketamine anesthesia, which brings dream-like experiences, gives high scores, matching what people report on waking.'],
  rel:['cs_awake','cs_nrem','cs_uws']},
 cs_awake:{stats:[['3–15','Glasgow Coma Scale range'],['~0.5','typical complexity (PCI)'],['20%','of the body’s energy']],
  how:['The arousal system keeps the cortex switched on.','The thalamus passes the senses through to the cortex.','Front and back of the cortex stay in close, varied conversation, and fast gamma rhythms link distant areas.'],
  signs:['Eyes: open on their own (4 of 4)','Speech: oriented, knowing name, place and time (5 of 5)','Movement: obeys commands (6 of 6)','Total 15 out of 15: the highest Glasgow Coma Scale score'],
  deep:['Awareness also comes in levels while awake: drowsiness, focused attention and deep absorption in a task each feel different and show different brain patterns.','Even when awake, we are aware of only a small part of what the brain processes. Most of the work, from steering our steps to understanding grammar, happens outside awareness.'],
  rel:['cs_rem','cs_lis']},
 cs_rem:{stats:[['~25%','of a night’s sleep'],['~0.45','typical complexity (PCI)'],['1953','REM discovered']],
  how:['The pons switches REM sleep on and blocks the muscles.','Visual and emotional areas, and the hippocampus, are active.','The prefrontal cortex, which checks logic, is quieter, so strange events go unquestioned.'],
  deep:['A magnetic pulse during REM sleep produces a complex echo, like waking, while the same pulse in deep sleep produces a simple one, matching the fact that dreams are experienced.'],
  rh:'A Christian view', reflect:['Scripture speaks of God at times instructing people in dreams: “In a dream, in a vision of the night, when deep sleep falleth upon men, in slumberings upon the bed; then he openeth the ears of men, and sealeth their instruction” (Job 33:15–16). Even in sleep, the mind is not beyond His reach.'],
  rel:['cs_nrem','cs_awake']},
 cs_nrem:{stats:[['~0.2','typical complexity (PCI)'],['0.5–2 Hz','slow delta waves'],['~20%','of a night’s sleep']],
  how:['Cortical neurons switch together between “on” bursts and “off” silences about once a second.','During the off periods, regions cannot exchange rich information.','A magnetic pulse produces a big, simple wave that stays local and fades.'],
  deep:['Even in deep sleep, the brain keeps working: it stores memories, clears waste and restores energy.'],
  rel:['cs_rem','cs_pci','cs_anes']},
 cs_anes:{stats:[['1846','first public demonstration'],['~0.2','complexity under propofol'],['GABA','main target of many anesthetics']],
  how:['Many anesthetics strengthen GABA, the brain’s main calming messenger.','Front–back communication in the cortex breaks down.','The thalamus and cortex slip into slow, synchronized rhythms, similar to deep sleep.'],
  signs:['Heart rate, blood pressure and breathing','No response to speech or touch','EEG: slow waves and a strong alpha rhythm over the front of the brain','Processed EEG “depth” numbers on a monitor'],
  deep:['Anesthesiologists track depth with vital signs and sometimes with EEG monitors that read the brain’s rhythms.','Not every anesthetic works the same way: ketamine blocks a different receptor and leaves the cortex busy.'],
  rh:'A Christian view', reflect:['When some objected to pain relief in childbirth, the Scottish doctor and Christian James Young Simpson, who introduced chloroform in 1847, pointed to Genesis 2:21: “And the LORD God caused a deep sleep to fall upon Adam, and he slept”. Relieving suffering through medicine can be an act of compassion.'],
  rel:['cs_nrem','cs_coma']},
 cs_coma:{stats:[['3','lowest Glasgow Coma Scale score'],['2–4 wk','coma rarely lasts longer'],['1974','scale created']],
  how:['Damage to the upper brainstem arousal core, or to both hemispheres, stops the cortex from being switched on.','Without arousal, awareness cannot arise.','Basic brainstem reflexes may continue.'],
  signs:['Eyes stay closed, even to pain','No sleep–wake cycles','No purposeful movement or speech','A Glasgow Coma Scale score usually 8 or below'],
  deep:['Most people who survive a coma begin to wake within days to weeks, often passing through unresponsive wakefulness or the minimally conscious state on the way.','Doctors sometimes induce coma with medicines to protect an injured brain; this is different from coma caused by injury.'],
  rh:'Every person has worth', reflect:['A person’s worth does not depend on how well they can respond. Each is made in the image of God (Genesis 1:27), and every patient deserves patience, careful testing and love.'],
  with:['cs_aras'], rel:['cs_aras','cs_uws','cs_mcs']},
 cs_uws:{stats:[['~1 in 4','unresponsive patients followed commands covertly (2024)'],['2006','“imagine playing tennis” study'],['2010','new name proposed']],
  how:['The brainstem and hypothalamus work, so eyes open and sleep–wake cycles continue.','Frontal and parietal networks, and their links with the thalamus, are badly damaged.','Sensory areas may still respond to sound or touch, but the response does not spread.'],
  signs:['Eyes open on their own; sleep–wake cycles present','Only reflex movements: startle, grimace, pulling away from pain','No consistent tracking of a mirror and no following of commands','Checked with the Coma Recovery Scale–Revised, repeated several times'],
  deep:['Brain scans and EEG can now look for hidden awareness by asking patients to imagine actions, such as playing tennis or walking through their home, and seeing whether the right brain areas respond.'],
  rh:'Every person has worth', reflect:['The discovery of hidden awareness in some unresponsive patients is a strong reminder to treat every patient with dignity. “For thou hast possessed my reins: thou hast covered me in my mother’s womb” (Psalm 139:13; “reins” means the inmost being): God knows each person from the inside, even when others cannot.'],
  rel:['cs_mcs','cs_coma','cs_pci']},
 cs_mcs:{stats:[['2002','defined'],['partial','thalamus–cortex loops'],['years','recovery can continue']],
  how:['Thalamus–cortex loops partly work.','The default mode network remains partly connected.','Signs of awareness come and go, so repeated testing is needed.'],
  signs:['Following a mirror or moving object with the eyes','Reaching for or holding objects in the right way','Following simple commands now and then','Smiling or crying in response to the right situation, not at random'],
  deep:['Many patients move from unresponsive wakefulness to the minimally conscious state within weeks or months, and some keep improving for years.','Patients who can follow commands are sometimes described as “MCS plus”, and those who cannot as “MCS minus”.'],
  rh:'Every person has worth', reflect:['Families often notice small responses before clinicians do. Patient, loving attention is both good medicine and an expression of the love Christ showed to the sick and the weak.'],
  rel:['cs_uws','cs_cthal']},
 cs_lis:{stats:[['~0.5','normal complexity (PCI)'],['1997','book dictated by blinking'],['~3 in 4','reported being happy (2011)']],
  how:['Damage to the front of the pons cuts the motor pathways from the cortex to the body.','The arousal system at the back of the brainstem is spared, so the person is awake.','The cortex is intact, so awareness is complete.'],
  signs:['Awake, with eyes open','Up-and-down eye movements and blinking preserved','Answers by blinking, for example once for yes and twice for no','Scans show damage in the front of the pons'],
  deep:['In a 2011 survey of people with long-term locked-in syndrome, about three out of four said they were happy.'],
  rh:'Every person has worth', reflect:['Locked-in syndrome shows that a rich inner life can exist even when the body cannot express it. “For which cause we faint not; but though our outward man perish, yet the inward man is renewed day by day” (2 Corinthians 4:16).'],
  rel:['cs_awake','cs_coma']},
 cs_moment:{stats:[['~60 ms','signal reaches visual cortex'],['~200 ms','awareness begins to form'],['~300 ms','ignition when seen']],
  how:['0–60 ms: light reaches the eyes and travels through the thalamus to the primary visual cortex.','60–200 ms: a fast forward sweep climbs the visual areas and recognizes the shape as a word.','100–300 ms: recurrent loops bind the features together in the posterior cortex.','If seen, from about 300 ms: ignition spreads the word to frontal and parietal hubs, where it can be reported, remembered and acted on.','If not seen: the activity stays local and fades.'],
  deep:['The bottom trace shows a simplified EEG: P1 and N1 waves for the first sweep, the visual awareness negativity at about 200 ms, and the large P3b wave that appears only when the word is seen.','Much of what the brain does is never conscious, yet it still guides us: unseen words can speed up related responses, and unseen threats can quicken the heart.'],
  rh:'A Christian view',
  reflect:['Each conscious moment rests on billions of precisely timed signals, yet the one who sees is a person, not a pathway.','The word shown here, LIGHT, recalls Psalm 119:105: “Thy word is a lamp unto my feet, and a light unto my path.”'],
  terms:[['Masking','Covering a briefly flashed image with a pattern, so that it is processed by the brain but often not seen.'],['Threshold','The point at which a stimulus is seen about half the time.'],
   ['Feedforward and feedback','Signals that climb from lower to higher areas, and signals that come back down.'],['Ignition','A sudden, self-sustaining surge of activity that spreads to frontal and parietal hubs.'],
   ['Unconscious processing','Work the brain does on information that never reaches awareness, such as recognizing a masked word.']],
  demo:'mask',
  myths:[['We see the world instantly and exactly as it is.','Awareness forms over about a third of a second, and the brain fills gaps and predicts. You never notice the blind spot in each eye, because the brain fills it in.'],
   ['Hidden “subliminal” messages can make people buy things.','Unseen words can have small, brief effects in the lab. The famous 1957 claim that flashing “eat popcorn” in cinemas boosted sales was later admitted to be made up.']],
  rel:['cs_states','cs_networks','cs_origin','cs_mind']},
 cs_sweep:{stats:[['~60 ms','to primary visual cortex'],['~150 ms','to recognize a word'],['30+','visual areas']],
  how:['The retina turns light into signals; the optic nerves cross partly at the optic chiasm.','The thalamus relay (LGN) passes them to the primary visual cortex.','Areas V2 and V4 add shape and color; the temporal lobe recognizes objects, faces and written words.'],
  demo:'spot',
  deep:['A small region on the underside of the left temporal lobe, called the visual word form area, becomes specialized for written words as a person learns to read.'],
  with:['cs_thalcx'], rel:['cs_recur','cs_moment']},
 cs_recur:{stats:[['~100–300 ms','recurrent processing'],['~200 ms','awareness negativity'],['2-way','feedforward and feedback']],
  how:['Higher areas send signals back to earlier ones.','Earlier areas sharpen their response to match what higher areas expect.','Features are bound into one object and held for a moment.'],
  demo:'kanizsa',
  deep:['Victor Lamme proposed that this local recurrent processing is enough for visual experience, even before information is broadcast to the frontal lobes.'],
  with:['cs_sweep'], rel:['cs_sweep','cs_hotzone']},
 cs_hotzone:{stats:[['back','of the cortex'],['V4','color area'],['MT','motion area']],
  how:['Parietal, temporal and occipital areas hold the specific contents of experience.','Each content has its own area: color, motion, faces, places, words.','Rich local connections let these areas form an integrated whole.'],
  deep:['Integrated information theory, proposed by Giulio Tononi, predicts that the posterior cortex, with its grid-like, richly interconnected layout, is the main seat of experience.','In a 2017 study, sleepers who were woken and said they had been dreaming showed less slow-wave activity in this posterior zone just before waking, in both REM and non-REM sleep.'],
  rh:'A Christian view', reflect:['Even the most detailed map of the brain shows what accompanies experience, not experience itself. “For now we see through a glass, darkly; but then face to face” (1 Corinthians 13:12).'],
  rel:['cs_recur','cs_ignite']},
 cs_ignite:{stats:[['~300 ms','ignition begins'],['P3b','its EEG signature'],['1988','global workspace proposed']],
  how:['Several pieces of information compete for the workspace.','The winner ignites: activity surges and spreads to frontal and parietal hubs.','The hubs hold it and broadcast it brain-wide, so memory, language and planning can use it.','Other information is held back until the next moment.'],
  tryit:'Watch a fast stream of letters for two numbers hidden among them. If the second number comes within about half a second of the first, it is often missed. This “attentional blink” happens because the workspace is still busy with the first number, so the second fails to ignite.',
  deep:['Ignition is all-or-none: in experiments near the threshold of seeing, the same word either ignites fully or fades, with little in between.','Long-range neurons with long axons, especially in the prefrontal and parietal cortex, are thought to carry the broadcast.'],
  with:['cs_hotzone'], rel:['cs_hotzone','cs_cen']},
 cs_thalcx:{stats:[['2-way','loops with every cortical area'],['~40 Hz','gamma rhythm'],['pulvinar','visual coordinator']],
  how:['Each cortical area sends signals down to the thalamus and receives signals back.','The pulvinar helps visual areas lock into a shared rhythm.','The central thalamus keeps the frontal cortex active.'],
  deep:['Small strokes in the thalamus on both sides can cause coma, while much larger areas of the cortex can be lost without it.','When distant areas fire in the same rhythm, their messages arrive at the right moment to influence each other: “communication through coherence”.'],
  rel:['cs_cthal','cs_sweep']},
 cs_claustrum:{stats:[['<1 mm','to a few mm thick'],['2005','“conductor” idea published'],['nearly all','cortical areas connected']],
  how:['The claustrum receives input from nearly the whole cortex and sends signals back.','It may help keep distant areas coordinated, or help focus attention.'],
  deep:['Studies in mice show that claustrum neurons can quiet broad areas of the cortex at once, which may help synchronize them.','Because the claustrum is so thin and so deep, it is very hard to study in people: its neighbors are easily affected by mistake.'],
  rel:['cs_ignite','cs_thalcx']},
 cs_cbl:{stats:[['~69 billion','neurons'],['~80%','of the brain’s neurons'],['little','role in awareness']],
  how:['The cerebellum is built from many repeating, parallel modules.','Each module handles its own task with little crosstalk.','This layout is excellent for fast, precise control but poor at forming one unified experience.'],
  deep:['This is one of the strongest clues that consciousness depends on how a network is organized, not just on its size.','Integrated information theory explains it this way: a system built from many separate modules, however large, joins very little information into one whole.'],
  rel:['cs_hotzone','cs_pci']},
 cs_covert:{stats:[['2006','first scanner study'],['2010','first yes-or-no answers'],['~1 in 4','hidden responders (2024)']],
  how:['The patient hears an instruction: “imagine playing tennis” or “imagine walking around your home”.','They imagine it for about 30 seconds, then rest. This is repeated several times.','Tennis activates the supplementary motor area; walking through a house activates spatial memory areas.','If the pattern reliably follows the instructions, the person must be hearing, understanding and choosing to respond.'],
  deep:['A negative result does not prove that someone is unaware: they may be asleep, unable to hear, or have damage to the very areas being tested. Doctors combine several tests and repeat them.','Bedside EEG versions are being developed so that more patients can be tested without a scanner.'],
  rh:'Every person has worth', reflect:['These studies remind us that we cannot always see a person’s inner life from the outside. “For the LORD seeth not as man seeth; for man looketh on the outward appearance, but the LORD looketh on the heart” (1 Samuel 16:7).'],
  rel:['cs_uws','cs_mcs','cs_pci']},
 cs_blind:{stats:[['1974','term coined'],['~10%','of optic nerve fibers take other routes'],['>chance','guesses in the blind field']],
  how:['V1 is damaged, so the main route from the eyes no longer produces conscious sight on that side.','A smaller route runs from the eyes to the superior colliculus in the midbrain, then to the pulvinar of the thalamus.','From there, and from a few cells in the LGN, signals reach the motion area (MT) and the amygdala.','These areas can guide the eyes and hands, but without V1 and its loops the information does not become a conscious experience.'],
  deep:['Some patients report a vague feeling that “something happened” without seeing anything. Researchers study the line between this feeling and true seeing to learn what awareness adds.','Visual neglect, after damage to the right parietal lobe, shows a different split: the eyes and V1 work, but awareness of the left side of space is lost because attention no longer reaches it.'],
  rh:'A Christian view', reflect:['Much of how we are kept and guided happens without our knowing it. “The LORD shall preserve thy going out and thy coming in from this time forth, and even for evermore” (Psalm 121:8).'],
  rel:['cs_sweep','cs_thalcx','cs_split']},
 cs_split:{stats:[['~200 million','fibers in the corpus callosum'],['1960s','first split-brain studies'],['1981','Nobel Prize for Sperry']],
  how:['A word is flashed to the left of where the patient is looking.','It reaches only the right hemisphere, which sees it but cannot speak.','The left hemisphere, which controls speech, did not see it, so the patient says “nothing”.','Yet the left hand, guided by the right hemisphere, can feel among hidden objects and pick the right one.'],
  deep:['The speaking left hemisphere often makes up a reason for what the left hand did. Michael Gazzaniga called this the “interpreter”: a part of us that tells a story to make sense of our own actions.','Today the full operation is rare. When surgery is needed, surgeons often cut only part of the corpus callosum.'],
  tryit:'Hold a small object, like a pen or a coin, in your left hand behind your back and feel it without looking. You can name it easily: touch signals go to your right hemisphere, and the corpus callosum carries them across to the language areas on the left. Many split-brain patients could not name it, though their left hand could point to it.',
  rh:'A Christian view', reflect:['Even with the bridge between the two halves cut, patients go on living as one person, with one name and one story. Scripture speaks of the whole person: “And the very God of peace sanctify you wholly; and I pray God your whole spirit and soul and body be preserved blameless unto the coming of our Lord Jesus Christ” (1 Thessalonians 5:23).'],
  rel:['cs_ignite','cs_blind','cs_hotzone']},
 cs_networks:{stats:[['4+','major networks'],['~47%','of time mind-wandering'],['1','salience switch']],
  how:['Looking inward: the default mode network rises for memories, imagination and self-reflection.','Focusing outward: the executive and attention networks rise to handle tasks and the world around us.','The two tend to see-saw: when one rises, the other falls.','The salience network notices what matters and flips the switch.'],
  deep:['Healthy minds move flexibly between inward and outward modes. Getting stuck in either is linked to problems such as rumination or distractibility.','These networks change with practice: training attention, learning and habits of thought all reshape their connections.'],
  rh:'A Christian view',
  reflect:['What we repeatedly fill our minds with shapes the networks we build. Scripture calls believers to an active renewal of the mind.','Prayer and meditation on Scripture may engage both the inward and the focused networks: quiet reflection joined with attentive thought.'],
  terms:[['Network','A set of distant brain areas whose activity rises and falls together.'],['Hub','A highly connected area that links many others, like a busy airport.'],
   ['Functional connectivity','How closely the activity of two areas moves together over time.'],['Anticorrelated','When one network rises, the other tends to fall, like a see-saw.'],
   ['Mind-wandering','Thoughts drifting away from the task at hand toward memories, plans or daydreams.'],['Metacognition','Thinking about your own thinking: knowing what you know and how sure you are.']],
  myths:[['We only use 10 percent of our brains.','Brain scans show activity throughout the brain over the course of a day. Even at rest, networks such as the default mode network are busy.'],
   ['A wandering mind is always a bad thing.','On average, people report feeling a little less happy while their minds wander, but wandering also helps with planning, problem-solving and creativity. Trouble comes when it gets stuck in worry or rumination.'],
   ['People can focus fully on two demanding tasks at once.','The brain switches rapidly between them, and each switch costs time and causes more errors.']],
  rel:['cs_states','cs_moment','cs_origin','cs_mind']},
 cs_dmn:{stats:[['2001','named by Marcus Raichle'],['~47%','of waking moments mind-wandering'],['5','main hub areas']],
  how:['Hubs along the midline, the medial prefrontal cortex and the posterior cingulate, are linked with the angular gyrus, lateral temporal cortex and hippocampus.','They rise together when attention turns inward.','They quiet when a demanding outside task begins.'],
  tryit:'Sit quietly for one minute and focus only on your breathing. Each time you notice your mind has wandered, count it and gently come back. Most people wander several times. Brain scans suggest that the moment of noticing involves the salience network.',
  deep:['The network was discovered by noticing that some areas became less active, not more, when people started a task.'],
  rh:'A Christian view',
  reflect:['Where the mind wanders matters. “Finally, brethren, whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure, whatsoever things are lovely, whatsoever things are of good report; if there be any virtue, and if there be any praise, think on these things” (Philippians 4:8).',
   '“Be still, and know that I am God” (Psalm 46:10): stillness before God is not an empty mind but a mind turned toward Him.'],
  rel:['cs_sal','cs_cen']},
 cs_cen:{stats:[['~4','chunks in working memory'],['2','main hubs per side'],['goal','directed']],
  how:['The dorsolateral prefrontal cortex holds goals and rules.','The posterior parietal cortex holds and manipulates information.','Together they keep you on task, pushing distractions aside.'],
  deep:['Sleep loss, stress and constant interruptions weaken this network’s control, which is one reason rest helps focus.','This network works closely with the dorsal attention network, and both quiet the default mode network during focused work.'],
  rh:'A Christian view', reflect:['Jesus said: “Thou shalt love the Lord thy God with all thy heart, and with all thy soul, and with all thy mind” (Matthew 22:37). Focused, careful thinking is one way to love God.'],
  rel:['cs_dan','cs_sal']},
 cs_sal:{stats:[['2','key hubs: insula and cingulate'],['VENs','special large neurons'],['switch','between networks']],
  how:['The anterior insula senses what is important, inside the body and outside.','The anterior cingulate helps decide what to do about it.','Together they turn up the executive network and turn down the default mode network, or the reverse.'],
  deep:['Vinod Menon and Lucina Uddin described this switching role in 2010.','The anterior insula also senses the body’s inner state, such as heartbeat, breathing and the gut, and may help join body and world into one felt moment.'],
  with:['cs_dmn','cs_cen'], rel:['cs_dmn','cs_cen']},
 cs_dan:{stats:[['~50%','missed the gorilla'],['2','attention networks'],['right','side dominant for catching surprises']],
  how:['The dorsal network (frontal eye fields and intraparietal sulcus) directs attention on purpose.','The ventral network (temporoparietal junction and inferior frontal cortex) catches the unexpected.','Together they decide much of what reaches awareness.'],
  tryit:'In a famous 1999 experiment, people counted basketball passes in a short video while a person in a gorilla suit walked through the scene. About half never noticed the gorilla. Without attention, even striking things can fail to reach awareness. This is called inattentional blindness.',
  deep:['Attention and consciousness are closely linked but not identical: attention can be drawn to things we never become aware of.'],
  rel:['cs_cen','cs_sal']},
 cs_meta:{stats:[['front','most forward part of the brain'],['2010','grey-matter study'],['confidence','what it judges']],
  how:['The frontopolar cortex monitors the brain’s own decisions.','It compares how sure we feel with how well we do.','It helps us notice errors and change course.'],
  tryit:'Before checking your answers on a quiz, rate how sure you are of each from 1 to 5. Then check. Over time, notice whether your confidence matches your accuracy: a close match is good metacognition.',
  deep:['Metacognition can be trained: feedback on how accurate your confidence was helps people judge themselves better.'],
  rh:'A Christian view',
  reflect:['The ability to examine our own hearts is a gift and a responsibility. “Search me, O God, and know my heart: try me, and know my thoughts” (Psalm 139:23).','“For what man knoweth the things of a man, save the spirit of man which is in him?” (1 Corinthians 2:11).'],
  rel:['cs_dmn','cs_cen']}
};
var CS_VERSE={cs_states:['“And the LORD God formed man of the dust of the ground, and breathed into his nostrils the breath of life; and man became a living soul.”','Genesis 2:7 (KJV)'],
 cs_moment:['“The spirit of man is the candle of the LORD, searching all the inward parts of the belly.”','Proverbs 20:27 (KJV)'],
 cs_origin:['“But there is a spirit in man: and the inspiration of the Almighty giveth them understanding.”','Job 32:8 (KJV)'],
 cs_mind:['“For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.”','2 Timothy 1:7 (KJV)'],
 cs_networks:['“And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.”','Romans 12:2 (KJV)']};
// the states map: wakefulness (x) and awareness (y), typical complexity after a zap (pci, null when not measured)
var CS_ST={
 wake:{id:'cs_awake',x:0.92,y:0.95,pci:0.55,lab:'Awake'},
 lis:{id:'cs_lis',x:0.78,y:0.88,pci:0.53,lab:'Locked-in'},
 rem:{id:'cs_rem',x:0.2,y:0.62,pci:0.45,lab:'Dreaming'},
 mcs:{id:'cs_mcs',x:0.7,y:0.45,pci:0.38,lab:'Minimally conscious',short:'Min. conscious'},
 uws:{id:'cs_uws',x:0.74,y:0.13,pci:0.22,lab:'Unresponsive'},
 nrem:{id:'cs_nrem',x:0.3,y:0.3,pci:0.2,lab:'Deep sleep'},
 anes:{id:'cs_anes',x:0.15,y:0.16,pci:0.18,lab:'Anesthesia'},
 coma:{id:'cs_coma',x:0.05,y:0.0,pci:null,lab:'Coma'}};
var CS_ST_ORDER=['wake','lis','rem','mcs','uws','nrem','anes','coma'];
var CS_ST_SUB={wake:'Brainstem on, cortex richly connected',lis:'Fully aware, but the body cannot move',rem:'Cut off from the world, yet experiencing',mcs:'Signs of awareness that come and go',
 uws:'Eyes open, but no signs of awareness',nrem:'Cortex active, but experience fades',anes:'Switched off by medicine, reversibly',coma:'Cannot be woken; eyes closed'};
// relative activity of brain regions in each state (0 to 1), simplified from imaging studies
var CS_ACT=(function(){
  var K=['wake','lis','rem','mcs','uws','nrem','anes','coma'], a: Record<string, any>={}, base={wake:0.72,lis:0.7,rem:0.6,mcs:0.42,uws:0.24,nrem:0.25,anes:0.16,coma:0.1};
  K.forEach(function(k){ a[k]={}; });
  function set(ids,v){ ids.forEach(function(id){ K.forEach(function(k,i){ a[k][id]=v[i]; }); }); }
  //               wake  lis   rem   mcs   uws   nrem  anes  coma
  set(['prefrontal'],[0.85,0.8, 0.3, 0.35,0.15,0.18,0.1, 0.08]);
  set(['parietal'],  [0.82,0.8, 0.5, 0.45,0.15,0.22,0.1, 0.08]);
  set(['premotor','broca'],[0.75,0.7,0.5,0.38,0.18,0.22,0.14,0.1]);
  set(['motor'],     [0.72,0.62,0.6, 0.35,0.25,0.22,0.14,0.1]);
  set(['sensory'],   [0.72,0.7, 0.45,0.42,0.38,0.22,0.16,0.1]);
  set(['occipital'], [0.75,0.72,0.72,0.45,0.38,0.25,0.18,0.1]);
  set(['temporal','wernicke'],[0.72,0.7,0.72,0.45,0.25,0.25,0.15,0.1]);
  set(['auditory'],  [0.72,0.7, 0.55,0.45,0.42,0.25,0.18,0.1]);
  set(['thalamus'],  [0.82,0.8, 0.78,0.45,0.3, 0.25,0.1, 0.08]);
  set(['cingulate'], [0.75,0.72,0.82,0.42,0.18,0.25,0.12,0.08]);
  set(['hippocampus'],[0.65,0.62,0.75,0.4,0.3, 0.55,0.3, 0.15]);
  set(['amygdala'],  [0.6, 0.6, 0.92,0.4, 0.3, 0.3, 0.2, 0.12]);
  set(['insula'],    [0.68,0.66,0.6, 0.4, 0.25,0.28,0.15,0.1]);
  set(['basal','snigra'],[0.68,0.6,0.6,0.38,0.3,0.3,0.2,0.12]);
  set(['hypothalamus'],[0.65,0.65,0.55,0.6,0.6, 0.45,0.4, 0.35]);
  set(['pituitary'], [0.5, 0.5, 0.5, 0.5, 0.5, 0.6, 0.45,0.4]);
  set(['midbrain'],  [0.72,0.7, 0.75,0.65,0.65,0.32,0.25,0.05]);
  set(['pons'],      [0.65,0.35,0.95,0.6, 0.6, 0.35,0.3, 0.05]);
  set(['medulla'],   [0.6, 0.55,0.6, 0.6, 0.62,0.55,0.45,0.4]);
  set(['cerebellum'],[0.65,0.5, 0.5, 0.4, 0.35,0.25,0.2, 0.15]);
  set(['callosum'],  [0.55,0.55,0.45,0.35,0.2, 0.3, 0.15,0.1]);
  a.base=base; return a;
})();
var CS_IDS=REGIONS.filter(function(r){ return r.mode==='mind'; }).map(function(r){ return r.id; });
var CS_OVER={states:'cs_states',moment:'cs_moment',networks:'cs_networks',origin:'cs_origin',mindw:'cs_mind'}, CS_OVERS=['cs_states','cs_moment','cs_networks','cs_origin','cs_mind'];
var CS_ML={mol:['cs_lvmol','Molecules and synapses','Chemical messengers pass signals across about 100 trillion synapses.'],neu:['cs_lvneu','Neurons','About 86 billion cells, each adding up its inputs and firing or staying quiet.'],cir:['cs_lvcir','Circuits','Small teams of neurons, looping through the cortex and deep structures.'],net:['cs_lvnet','Networks','Distant regions working together across the whole brain.'],all:['cs_lvall','The whole mind','Every level at once: perceiving, remembering, feeling and choosing.']}, CS_ML_K=['mol','neu','cir','net','all'];
var CS_OR={pow:['cs_power','The power switch','Brainstem and thalamus switch the cortex on.'],con:['cs_content','The contents','Cortex areas for color, motion, faces, sound, touch.'],self:['cs_self','The self','Areas that make experience feel like your own.']};
var PRIORITY_CS=CS_IDS.filter(function(id){ return CS_OVERS.indexOf(id)<0; }).concat(CS_OVERS);
// a moment of awareness: what the bar says at each point of the trial (ms)
var CS_PHASE: any[]=[[0,'Light from the word reaches the eyes','The retina turns it into nerve signals'],[25,'Signals travel to the thalamus','The optic nerves carry them to the LGN relay'],
 [55,'Primary visual cortex responds','Edges and lines are detected at the back of the brain'],[100,'The first sweep climbs the visual areas','Shapes and letters are picked out (P1 and N1 waves)'],
 [170,'Recurrent loops bind the features','Higher areas talk back to lower ones'],[280,'@','@'],[460,'@','@']];
var CS_PHASE_SEEN={280:['Ignition! The word is shared brain-wide','Frontal and parietal hubs light up (P3b wave)'],460:['The word “LIGHT” is in awareness','You could now say it, remember it and act on it']};
var CS_PHASE_UNSEEN={280:['No ignition: the mask won the race','The activity stays local at the back of the brain'],460:['The word was not seen','Yet it was processed, and can still nudge later responses']};
var csv='states', csBuilt=false, csG=new THREE.Group(), csPick=[], csPaths=[], csMeshes=[], csStn=[], csStStn=[], csPhStn=[], csAnch={}, csXrayBefore=false;
var csState='wake', csAct={}, csMoving=true, csColDirty=true, csColT=0, csSigWas=null, csZapT=-1, csRipple=null, csZapTarget=null, csCard=null, csCardTex: Record<string, any>={};
var csT=0, csPlaying=false, csSeen=true, csWaveKey='', csMapKey='', csMoTxt='', csCardKey='';
var csOr='pow', csOrStn=[], csMl='mol', csMlStn=[], csNwKey='', csIn=true, csSw=1, csSwFrom=1, csSwP=1, csSal=0, csbar=$('#csbar');
csG.visible=false; scene.add(csG);
function isCS(id){ return !!(id && R[id] && R[id].mode==='mind'); }
function csSel(){ return (isCS(selected) && CS_OVERS.indexOf(selected)<0 && !R[selected].st)?selected:null; }
function csEnv(t,a,b,c,d){ if(t<=a || t>=d) return 0; if(t<b) return (t-a)/(b-a); if(t<=c) return 1; return (d-t)/(d-c); }
function buildMind(){
  if(csBuilt) return; csBuilt=true;
  function V(a){ return a.isVector3?a.clone():new THREE.Vector3(a[0],a[1],a[2]); }
  var rnd=(function(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })(1949);
  function rr(a,b){ return a+(b-a)*rnd(); }
  function S(t,ax,az){ var c=stemCurve.getPointAt(t), r=0.12*stemTaper(t); return [c.x+ax*r,c.y,c.z+az*r]; }
  function sp(d,s,l?){ return surfacePoint(d,s,l==null?-0.02:l); }
  function tmat(c,o){ return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.4,metalness:0,transparent:true},o||{})); }
  function creg(id,m,o){ o=o||{};
    m.userData={region:id,mind:true,lv:o.lv||R[id].lv,kind:o.kind||'part',role:o.role||null,env:o.env||null,cond:o.cond||'both',uamp:o.uamp==null?1:o.uamp,floor:o.floor!=null?o.floor:(o.kind==='path'?0.04:0.15),net:o.net||null,st:o.st||null,
      tex:m.userData.tex||null,spd:m.userData.spd||0.8,base:[m.material.color.r,m.material.color.g,m.material.color.b],op0:o.op||m.material.opacity,on:-1};
    m.material.transparent=true; if(o.kind==='path') csPaths.push(m); m.renderOrder=o.ro||5;
    R[id].meshes.push(m); csG.add(m); csMeshes.push(m); if(!o.nopick) csPick.push(m); return m; }
  var buckets={}, order=[];
  function put(id,key,mesh,o){ var k=id+'|'+key; if(!buckets[k]){ buckets[k]={id:id,list:[],o:o||{}}; order.push(k); } buckets[k].list.push(mesh); }
  function flush(){ order.forEach(function(k){ var b=buckets[k], L=b.list, first=L[0], m=first;
      if(L.length>1){ var mat=first.material, tex=null; if(first.userData.tex){ tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping; mat=mat.clone(); mat.emissiveMap=tex; }
        m=new THREE.Mesh(mergeMeshes(L),mat); m.userData.tex=tex; m.userData.spd=first.userData.spd||0.8; L.forEach(function(o){ o.geometry.dispose(); }); }
      creg(b.id,m,b.o); }); buckets={}; order=[]; }
  function ball(p,r,c,glow){ var m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),tmat(c,{emissive:c,emissiveIntensity:glow==null?0.45:glow})); m.position.copy(V(p)); return m; }
  function pulse(pts,r,col,step,spd?){ var c=new THREE.CatmullRomCurve3(pts.map(V),false,'centripetal'), L=c.getLength(), tex=pulseTex.clone(); tex.needsUpdate=true; tex.wrapS=THREE.RepeatWrapping;
    tex.repeat.set(Math.max(1,Math.round(L/(step||0.14))),1); tex.offset.x=rnd();
    var m=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(12,Math.round(L*60)),r||0.01,7,false),tmat(col,{emissive:col,emissiveMap:tex}));
    m.userData.tex=tex; m.userData.spd=spd||0.8; return m; }
  // a curved link that dips inward through the white matter
  function arc(a,b,r,col,step,spd){ var A=V(a), B=V(b), M=A.clone().lerp(B,0.5), d=M.clone().sub(BRAIN_C), L=A.distanceTo(B); M.sub(d.normalize().multiplyScalar(Math.min(0.32,0.1+0.18*L))); return pulse([A,M,B],r,col,step,spd); }
  function stations(id,list){ list.forEach(function(st){ var e=document.createElement('div'); e.className='label stn'; e.style.setProperty('--c',R[id].color); e.innerHTML='<i class="dot"></i>'; e.appendChild(document.createTextNode(st[0])); labelsEl.appendChild(e); csStn.push({el:e,p:V(st[1]),n:st[2]?V(st[2]).normalize():null,id:id}); }); }
  function lbl(text,color){ var e=document.createElement('div'); e.className='label stn'; e.style.setProperty('--c',color); e.innerHTML='<i class="dot"></i>'; e.appendChild(document.createTextNode(text)); labelsEl.appendChild(e); return e; }
  function cxp(id){ return anchors[id]?anchors[id].p.clone():BRAIN_C.clone(); }
  // shared landmarks (brain coordinates; +x is the person's left)
  var THAL=function(s){ return [s*0.14,0.12,-0.05]; }, CM=function(s){ return [s*0.075,0.13,-0.04]; }, HYP=function(s){ return [s*0.06,-0.08,0.15]; }, BF=function(s){ return [s*0.13,-0.07,0.3]; };
  var STR=function(s){ return [s*0.22,0.08,0.18]; }, EYE=function(s){ return [s*0.32,-0.3,1.06]; }, CHI=[0,-0.25,0.32], LGN=function(s){ return [s*0.22,-0.02,-0.12]; }, PUL=function(s){ return [s*0.15,0.1,-0.17]; };
  var V1=function(s){ return sp([0.12,0.05,-1],s); }, V2=function(s){ return sp([0.35,0.18,-0.93],s); }, V4=function(s){ return sp([0.45,-0.55,-0.75],s); }, VW=function(s){ return sp([0.4,-0.85,-0.25],s); };
  var IPS=function(s){ return sp([0.6,0.75,-0.45],s); }, DLPFC=function(s){ return sp([0.7,0.5,0.6],s); }, ACC=function(s){ return [s*0.07,0.42,0.42]; }, BROCA=sp([0.85,0.1,0.55],1);
  var MPFC=function(s){ return [s*0.07,0.3,0.78]; }, PCC=function(s){ return [s*0.07,0.5,-0.38]; }, ANG=function(s){ return sp([0.8,0.5,-0.5],s); }, LTC=function(s){ return sp([0.95,-0.3,-0.1],s); }, HIP=function(s){ return [s*0.3,-0.15,-0.2]; };
  var PPC=function(s){ return sp([0.75,0.62,-0.3],s); }, AINS=function(s){ return [s*0.5,0.02,0.15]; }, DACC=function(s){ return [s*0.07,0.46,0.3]; }, FEF=function(s){ return sp([0.5,0.75,0.35],s); };
  var TPJ=sp([0.9,0.3,-0.35],-1), IFG=sp([0.85,0.1,0.55],-1), FPC=function(s){ return sp([0.28,0.25,0.95],s); };
  var CX={pf:function(s){ return sp(lat(0.62,0.25),s); }, pm:function(s){ return sp(lat(0.3,0.62),s); }, pa:function(s){ return sp(lat(-0.45,0.55),s); }, oc:function(s){ return sp(lat(-0.85,0.05),s); }, te:function(s){ return sp(lat(0.1,-0.4),s); }};
  var OR='#ff9f1c', PK='#ff70a6', BL='#4cc9f0', TE='#2ec4b6', GO='#ffd60a', VI='#b388ff', RD='#e63946', HZ='#ff8c42';
  var NC={dmn:R.cs_dmn.color,cen:R.cs_cen.color,sal:R.cs_sal.color,dan:R.cs_dan.color,meta:R.cs_meta.color};

  /* ---------- states view */
  [1,-1].forEach(function(s){
    for(var t=0;t<=0.46;t+=0.06) put('cs_aras','rf',ball(S(t,s*0.32,-0.38),0.016,OR,0.6),{role:'aras'});
    put('cs_aras','p',pulse([S(0.32,s*0.3,-0.4),S(0.12,s*0.35,-0.35),[s*0.1,0.0,-0.08],CM(s)],0.009,OR,0.12),{kind:'path',role:'aras'});
    put('cs_aras','p',pulse([S(0.22,s*0.3,-0.2),S(0.04,s*0.35,0.1),HYP(s),BF(s),CX.pf(s)],0.009,OR,0.12),{kind:'path',role:'aras'});
    put('cs_aras','p',pulse([S(0.4,s*0.25,-0.45),S(0.15,s*0.5,-0.4),[s*0.28,0.15,-0.25],CX.pa(s)],0.008,OR,0.12),{kind:'path',role:'aras'});
    put('cs_cthal','m',ball(CM(s),0.03,R.cs_cthal.color,0.6),{role:'cthal'});
    var sh=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),tmat(R.cs_cthal.color,{opacity:0.2,depthWrite:false})); sh.position.set(s*0.14,0.12,-0.05); sh.scale.set(0.14,0.11,0.18); put('cs_cthal','sh',sh,{role:'cthal',op:0.2,ro:4,nopick:true});
    [CX.pf(s),CX.pm(s),CX.pa(s),CX.te(s),CX.oc(s),STR(s)].forEach(function(c){ var a=V(CM(s)), b=V(c), m=a.clone().lerp(b,0.5); m.y+=0.07; put('cs_cthal','p',pulse([a,m,b],0.008,PK,0.11,1.1),{kind:'path',role:'cthal'}); });
  });
  var les1=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),tmat(RD,{emissive:RD,emissiveIntensity:0.6,opacity:0.6,depthWrite:false})); les1.position.copy(V(S(0.18,0,-0.45))); les1.scale.set(0.12,0.09,0.08); put('cs_coma','les',les1,{role:'lesion',st:'coma',op:0.6,ro:6});
  var les2=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),tmat(RD,{emissive:RD,emissiveIntensity:0.6,opacity:0.6,depthWrite:false})); les2.position.copy(V(S(0.36,0,0.55))); les2.scale.set(0.1,0.1,0.06); put('cs_lis','les',les2,{role:'lesion',st:'lis',op:0.6,ro:6});
  // the zap: a figure-eight TMS coil over the left premotor cortex
  var ztg=sp(lat(0.22,0.76),1,0), nrm=ztg.clone().sub(BRAIN_C).normalize(), q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),nrm), tan=new THREE.Vector3(0,0,1).cross(nrm).normalize(), cc=ztg.clone().add(nrm.clone().multiplyScalar(0.17));
  csZapTarget=ztg.clone();
  [1,-1].forEach(function(k){ var ring=new THREE.Mesh(new THREE.TorusGeometry(0.075,0.017,10,32),tmat('#5c677d',{emissive:GO,emissiveIntensity:0.25,roughness:0.3,metalness:0.3})); ring.quaternion.copy(q); ring.position.copy(cc.clone().add(tan.clone().multiplyScalar(0.078*k))); put('cs_pci','coil',ring,{role:'coil'}); });
  var hd=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.022,0.3,12),tmat('#495057',{roughness:0.4})); hd.position.copy(cc.clone().add(nrm.clone().multiplyScalar(0.15))); hd.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),nrm); put('cs_pci','handle',hd,{role:'coil'});
  flush();
  csRipple=new THREE.Mesh(new THREE.TorusGeometry(1,0.06,8,40),new THREE.MeshBasicMaterial({color:GO,transparent:true,opacity:0,depthWrite:false})); csRipple.quaternion.copy(q); csRipple.position.copy(ztg.clone().add(nrm.clone().multiplyScalar(0.03))); csRipple.visible=false; csRipple.renderOrder=7; csG.add(csRipple);

  /* ---------- a moment of awareness */
  [1,-1].forEach(function(s){
    var eye=ball(EYE(s),0.1,'#e9f1fb',0.15); put('cs_sweep','eye',eye,{lv:'moment',env:[0,8,60,140],floor:0.4});
    var pup=ball(V(EYE(s)).add(new THREE.Vector3(0,0,0.088)),0.04,'#1d3557',0.1); put('cs_sweep','pup',pup,{lv:'moment',env:[0,8,60,140],nopick:true,floor:0.4});
    put('cs_sweep','on',pulse([EYE(s),[s*0.2,-0.28,0.7],CHI],0.012,BL,0.1,1.6),{kind:'path',env:[0,10,45,110]});
    put('cs_sweep','ot',pulse([CHI,[s*0.14,-0.22,0.12],[s*0.22,-0.12,-0.02],LGN(-s)],0.011,BL,0.1,1.6),{kind:'path',env:[12,25,60,130]});
    put('cs_sweep','or',pulse([LGN(s),[s*0.36,0.0,-0.35],[s*0.3,0.05,-0.7],V1(s)],0.011,BL,0.1,1.6),{kind:'path',env:[30,50,90,170]});
    put('cs_sweep','lg',ball(LGN(s),0.03,BL,0.5),{env:[18,30,80,160]});
    put('cs_sweep','v1',ball(V1(s),0.035,BL,0.55),{env:[50,62,140,320]});
    put('cs_sweep','vs',pulse([V1(s),V2(s),V4(s),VW(s)],0.012,BL,0.1,1.6),{kind:'path',env:[60,95,170,280]});
    put('cs_sweep','v4',ball(V4(s),0.03,BL,0.5),{env:[85,105,200,330]});
    put('cs_sweep','vw',ball(VW(s),s>0?0.038:0.028,BL,0.55),{env:[110,150,260,600],uamp:0.9});
    // recurrent loops: feedback from higher to lower areas, and sideways
    put('cs_recur','fb',arc(VW(s),V1(s),0.01,TE,0.08,1.4),{kind:'path',env:[110,170,300,380],uamp:0.6});
    put('cs_recur','fb',arc(V4(s),V2(s),0.009,TE,0.08,1.4),{kind:'path',env:[110,160,300,380],uamp:0.6});
    put('cs_recur','fb',arc(VW(s),CX.pa(s),0.009,TE,0.08,1.4),{kind:'path',env:[150,200,320,420],uamp:0.5});
    put('cs_recur','fb',arc(V2(s),CX.pa(s),0.008,TE,0.08,1.4),{kind:'path',env:[140,190,320,420],uamp:0.5});
    // the posterior hot zone: a glowing cap over the back of the cortex
    var nu=14, nv=16, pos=[], idx=[];
    for(var i=0;i<nu;i++) for(var j=0;j<nv;j++){ var u=-1+0.8*i/(nu-1), v=-0.6+1.45*j/(nv-1), p=surfacePoint(lat(u,v),s,0.035); pos.push(p.x,p.y,p.z); }
    for(i=0;i<nu-1;i++) for(j=0;j<nv-1;j++){ var a=i*nv+j, b=a+1, c=a+nv, d=c+1; idx.push(a,c,b,b,c,d); }
    var g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
    var cap=new THREE.Mesh(g,tmat(HZ,{emissive:HZ,emissiveIntensity:0.5,opacity:0.22,side:THREE.DoubleSide,depthWrite:false})); put('cs_hotzone','cap',cap,{op:0.22,ro:6,env:[150,230,600,700],uamp:0.55,floor:0});
    // ignition: frontal and parietal hubs and the long-range broadcast
    [DLPFC(s),IPS(s),ACC(s)].forEach(function(p){ put('cs_ignite','hub',ball(p,0.04,GO,0.7),{env:[270,330,600,700],cond:'seen'}); });
    put('cs_ignite','lk',arc(DLPFC(s),IPS(s),0.013,GO,0.12,1.2),{kind:'path',env:[280,340,600,700],cond:'seen'});
    put('cs_ignite','lk',arc(VW(s),DLPFC(s),0.012,GO,0.12,1.2),{kind:'path',env:[270,320,600,700],cond:'seen'});
    put('cs_ignite','lk',arc(IPS(s),ACC(s),0.011,GO,0.12,1.2),{kind:'path',env:[290,350,600,700],cond:'seen'});
    put('cs_ignite','lk',arc(DLPFC(s),ACC(s),0.011,GO,0.12,1.2),{kind:'path',env:[290,350,600,700],cond:'seen'});
    put('cs_ignite','lk',arc(V4(s),IPS(s),0.011,GO,0.12,1.2),{kind:'path',env:[280,340,600,700],cond:'seen'});
    // thalamus-cortex loops through the pulvinar
    put('cs_thalcx','pul',ball(PUL(s),0.034,PK,0.55),{env:[40,70,600,700],uamp:0.55});
    [V1(s),V4(s),VW(s),IPS(s),DLPFC(s)].forEach(function(c,i){ var a=V(PUL(s)), b=V(c), m=a.clone().lerp(b,0.5); m.y+=0.08; put('cs_thalcx','lp'+(i<3?'a':'b'),pulse([a,m,b],0.008,PK,0.09,1.3),{kind:'path',env:i<3?[60,110,600,700]:[260,320,600,700],uamp:i<3?0.6:0,cond:i<3?'both':'seen'}); });
    // claustrum: a thin sheet beneath the insula, wired to the whole cortex
    var cl=new THREE.Mesh(new THREE.BoxGeometry(0.016,0.2,0.44),tmat(VI,{emissive:VI,emissiveIntensity:0.5,opacity:0.85})); cl.position.set(s*0.43,0.02,0.05); cl.rotation.y=s*0.14; put('cs_claustrum','sheet',cl,{env:[230,300,600,700],uamp:0.4});
    [CX.pf(s),CX.pm(s),CX.pa(s),CX.oc(s),CX.te(s),V4(s)].forEach(function(c){ put('cs_claustrum','sp',pulse([[s*0.43,0.02,0.05],V([s*0.43,0.02,0.05]).lerp(V(c),0.5).add(new THREE.Vector3(s*0.05,0.03,0)),c],0.006,VI,0.1,1.1),{kind:'path',env:[250,320,600,700],cond:'seen'}); });
  });
  // commissural link: ignition crosses the corpus callosum
  put('cs_ignite','cc',pulse([DLPFC(1),[0,0.48,0.45],DLPFC(-1)],0.013,GO,0.12,1.2),{kind:'path',env:[300,360,600,700],cond:'seen'});
  put('cs_ignite','cc',pulse([IPS(1),[0,0.5,-0.25],IPS(-1)],0.012,GO,0.12,1.2),{kind:'path',env:[300,360,600,700],cond:'seen'});
  put('cs_ignite','br',ball(BROCA,0.036,GO,0.7),{env:[360,420,600,700],cond:'seen'});
  put('cs_ignite','lk',arc(DLPFC(1),BROCA,0.011,GO,0.12,1.2),{kind:'path',env:[340,400,600,700],cond:'seen'});
  // the cerebellum: many neurons, arranged as parallel modules
  var cb=new THREE.Box3(); R.cerebellum.meshes.forEach(function(m){ m.updateMatrixWorld(); cb.expandByObject(m); }); var cbc=cb.getCenter(new THREE.Vector3()), cbs=cb.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  R.cerebellum.meshes.forEach(function(m){ if(!m.geometry) return; var g2=new THREE.Mesh(m.geometry,tmat(R.cs_cbl.color,{opacity:0.16,depthWrite:false})); g2.position.copy(m.position); g2.scale.copy(m.scale); g2.quaternion.copy(m.quaternion); put('cs_cbl','ghost',g2,{op:0.16,ro:4,nopick:true}); });
  for(var k=0;k<11;k++){ var x=-0.85+1.7*k/10, pts=[]; for(var zi=0;zi<9;zi++){ var z=-0.85+1.7*zi/8, yy=1-x*x-z*z; if(yy<0.05) continue; pts.push([cbc.x+x*cbs.x*1.02,cbc.y+Math.sqrt(yy)*cbs.y*1.04,cbc.z+z*cbs.z*1.02]); }
    if(pts.length>2) put('cs_cbl','mod',pulse(pts,0.007,R.cs_cbl.color,0.07,0.9),{kind:'path'}); }
  flush();
  // the word on the screen in front of the eyes
  function cardTex(draw){ var c=document.createElement('canvas'); c.width=512; c.height=192; var g=c.getContext('2d'); if(g && g.fillRect){ draw(g); } var t=new THREE.CanvasTexture(c); return t; }
  csCardTex.word=cardTex(function(g){ g.fillStyle='#0b1020'; g.fillRect(0,0,512,192); g.fillStyle='#fff'; g.font='800 112px system-ui, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('LIGHT',256,100); });
  csCardTex.mask=cardTex(function(g){ g.fillStyle='#0b1020'; g.fillRect(0,0,512,192); g.fillStyle='#fff'; g.font='800 112px system-ui, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('#&%@#',256,100); });
  csCardTex.blank=cardTex(function(g){ g.fillStyle='#0b1020'; g.fillRect(0,0,512,192); g.fillStyle='#ffffff'; g.font='800 60px system-ui, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('+',256,100); });
  csCard=new THREE.Sprite(new THREE.SpriteMaterial({map:csCardTex.blank,transparent:true,depthWrite:false})); csCard.scale.set(0.38,0.145,1); csCard.position.set(0.22,0.0,1.24); csCard.renderOrder=8; csCard.userData={lv:'moment'}; csG.add(csCard);

  /* ---------- networks of the mind */
  var HUBS={dmn:[MPFC,PCC,ANG,LTC,HIP],cen:[DLPFC,PPC],sal:[AINS,DACC],dan:[FEF,IPS],meta:[FPC]};
  var NID={dmn:'cs_dmn',cen:'cs_cen',sal:'cs_sal',dan:'cs_dan',meta:'cs_meta'};
  Object.keys(HUBS).forEach(function(n){ [1,-1].forEach(function(s){ HUBS[n].forEach(function(f,i){ var r=(n==='dmn' && i<2)?0.05:0.04;
    put(NID[n],'h'+n,ball(f(s),r,NC[n],0.6),{lv:'networks',net:n});
    put(NID[n],'g'+n,ball(f(s),r*1.7,NC[n],0.4),{lv:'networks',net:n,op:0.18,nopick:true,ro:8}); }); }); });
  put('cs_dan','hv',ball(TPJ,0.04,NC.dan,0.6),{lv:'networks',net:'dan'}); put('cs_dan','hv',ball(IFG,0.04,NC.dan,0.6),{lv:'networks',net:'dan'});
  [1,-1].forEach(function(s){
    [[MPFC,PCC],[PCC,ANG],[PCC,HIP],[ANG,LTC],[MPFC,LTC],[MPFC,ANG]].forEach(function(e: any){ put('cs_dmn','l',arc(e[0](s),e[1](s),0.012,NC.dmn,0.12,1),{kind:'path',lv:'networks',net:'dmn'}); });
    put('cs_cen','l',arc(DLPFC(s),PPC(s),0.013,NC.cen,0.12,1),{kind:'path',lv:'networks',net:'cen'});
    put('cs_dan','l',arc(FEF(s),IPS(s),0.012,NC.dan,0.12,1),{kind:'path',lv:'networks',net:'dan'});
    put('cs_sal','l',arc(AINS(s),DACC(s),0.012,NC.sal,0.12,1),{kind:'path',lv:'networks',net:'sal'});
    put('cs_meta','l',arc(FPC(s),DLPFC(s),0.01,NC.meta,0.12,1),{kind:'path',lv:'networks',net:'meta'});
    put('cs_meta','l',arc(FPC(s),DACC(s),0.01,NC.meta,0.12,1),{kind:'path',lv:'networks',net:'meta'});
    // the salience switch: signals to both networks
    [MPFC(s),PCC(s),DLPFC(s),PPC(s)].forEach(function(t){ put('cs_sal','sw',arc(AINS(s),t,0.008,NC.sal,0.09,1.6),{kind:'path',lv:'networks',net:'salsw'}); });
  });
  put('cs_dmn','x',pulse([PCC(1),[0,0.56,-0.36],PCC(-1)],0.012,NC.dmn,0.12,1),{kind:'path',lv:'networks',net:'dmn'});
  put('cs_dmn','x',pulse([MPFC(1),[0,0.36,0.74],MPFC(-1)],0.012,NC.dmn,0.12,1),{kind:'path',lv:'networks',net:'dmn'});
  put('cs_dan','v',arc(TPJ,IFG,0.011,NC.dan,0.12,1),{kind:'path',lv:'networks',net:'dan'});
  flush();

  /* ---------- extra parts, shown when selected */
  var SC=function(s){ return S(0.03,s*0.4,-0.95); }, MT=function(s){ return sp([0.82,-0.05,-0.6],s); }, AMY=function(s){ return [s*0.28,-0.2,0.06]; };
  var SMA=function(s){ return sp([0.1,1,0.12],s,-0.03); }, PPA=function(s){ return [s*0.26,-0.28,-0.4]; }, AUD=cxp('auditory');
  var BLC=R.cs_blind.color, SPC=R.cs_split.color, TEN='#ffd166', HOM='#4cc9f0';
  function xo(o?){ return Object.assign({role:'extra'},o||{}); }
  // blindsight: a damaged right V1, and the side route through the midbrain and thalamus
  var les3=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),tmat(RD,{emissive:RD,emissiveIntensity:0.6,opacity:0.6,depthWrite:false})); les3.position.copy(V(V1(-1))); les3.scale.set(0.1,0.12,0.06);
  put('cs_blind','les',les3,xo({lv:'moment',op:0.6,ro:6}));
  [1,-1].forEach(function(s){
    put('cs_blind','eye',ball(EYE(s),0.1,'#e9f1fb',0.15),xo({lv:'moment'}));
    put('cs_blind','p',pulse([EYE(s),[s*0.2,-0.28,0.7],CHI,[s*0.12,-0.16,0.05],SC(s),PUL(s),MT(s)],0.011,BLC,0.1,1.4),xo({kind:'path',lv:'moment'}));
    put('cs_blind','p',pulse([PUL(s),[s*0.3,-0.05,-0.05],AMY(s)],0.009,BLC,0.1,1.4),xo({kind:'path',lv:'moment'}));
    put('cs_blind','p',pulse([LGN(s),[s*0.5,-0.05,-0.4],MT(s)],0.007,BLC,0.1,1.4),xo({kind:'path',lv:'moment'}));
    put('cs_blind','n',ball(SC(s),0.028,BLC,0.6),xo({lv:'moment'})); put('cs_blind','n',ball(PUL(s),0.03,BLC,0.6),xo({lv:'moment'}));
    put('cs_blind','n',ball(MT(s),0.034,BLC,0.6),xo({lv:'moment'})); put('cs_blind','n',ball(AMY(s),0.03,BLC,0.6),xo({lv:'moment'}));
  });
  // the split brain: fibers crossing the corpus callosum, and the cut
  var cut=[];
  [0.62,0.42,0.22,0.02,-0.18,-0.38,-0.58].forEach(function(u){ var a=sp(lat(u,0.55),1), b=sp(lat(u,0.55),-1), m=a.clone().lerp(b,0.5), L=a.distanceTo(b);
    m.sub(m.clone().sub(BRAIN_C).normalize().multiplyScalar(Math.min(0.32,0.1+0.18*L))); cut.push(m);
    put('cs_split','f',arc(a,b,0.009,SPC,0.1,1.2),xo({kind:'path',lv:'moment'})); });
  var cutC=new THREE.CatmullRomCurve3(cut); put('cs_split','cut',new THREE.Mesh(new THREE.TubeGeometry(cutC,48,0.022,8,false),tmat(RD,{emissive:RD,emissiveIntensity:0.6,opacity:0.7,depthWrite:false})),xo({lv:'moment',op:0.7,ro:6}));
  put('cs_split','h',ball(BROCA,0.04,SPC,0.6),xo({lv:'moment'})); put('cs_split','h',ball(V1(-1),0.035,SPC,0.6),xo({lv:'moment'}));
  // hidden awareness: tennis and home imagery
  [1,-1].forEach(function(s){
    put('cs_covert','t',ball(SMA(s),0.045,TEN,0.7),xo()); put('cs_covert','g',ball(SMA(s),0.08,TEN,0.4),xo({op:0.2,nopick:true,ro:8}));
    [PPA(s),PPC(s),CX.pm(s)].forEach(function(p){ put('cs_covert','h',ball(p,0.038,HOM,0.6),xo()); });
  });
  put('cs_covert','p',arc(AUD,SMA(1),0.009,TEN,0.1,1.2),xo({kind:'path'})); put('cs_covert','p',arc(AUD,SMA(-1),0.009,TEN,0.1,1.2),xo({kind:'path'}));
  put('cs_covert','p',arc(AUD,PPA(1),0.009,HOM,0.1,1.2),xo({kind:'path'})); put('cs_covert','p',arc(AUD,PPC(1),0.009,HOM,0.1,1.2),xo({kind:'path'}));
  flush();

  /* ---------- what is consciousness? view */
  var FFA=sp([0.42,-0.88,-0.42],-1), S1=cxp('sensory'), M1=cxp('motor'), PIN=[0,0.03,-0.26], PSMA=function(s){ return sp([0.12,0.97,0.34],s,-0.03); };
  var POW=R.cs_power.color, SLF=R.cs_self.color, UNI=R.cs_unity.color, WIL=R.cs_will.color, SEA=R.cs_seat.color, HRD=R.cs_hard.color;
  var CON=[[V4(1),'#ff5d8f','Color (V4)'],[MT(1),'#4cc9f0','Motion (MT)'],[FFA,'#ffd166','Faces (fusiform face area)'],[AUD,'#06d6a0','Sound (auditory cortex)'],[S1,'#b388ff','Touch (somatosensory cortex)']];
  function oo(o){ return Object.assign({lv:'origin'},o||{}); }
  // power: the upper brainstem core and the central thalamus, and their rising paths
  [1,-1].forEach(function(s){
    for(var t=0.06;t<=0.4;t+=0.07) put('cs_power','n',ball(S(t,s*0.3,-0.4),0.02,POW,0.6),oo({net:'pow'}));
    put('cs_power','n',ball(CM(s),0.035,POW,0.7),oo({net:'pow'}));
    put('cs_power','p',pulse([S(0.34,s*0.3,-0.4),S(0.12,s*0.35,-0.35),[s*0.1,0.0,-0.08],CM(s)],0.011,POW,0.12,1.2),oo({kind:'path',net:'pow'}));
    [CX.pf(s),CX.pa(s),CX.oc(s),CX.te(s)].forEach(function(p){ put('cs_power','p',arc(CM(s),p,0.008,POW,0.12,1.2),oo({kind:'path',net:'pow'})); });
  });
  put('cs_power','g',ball(S(0.2,0,-0.25),0.11,POW,0.4),oo({net:'pow',op:0.16,nopick:true,ro:8}));
  // contents: one area for each feature
  CON.forEach(function(c){ put('cs_content','n'+c[1],ball(c[0],0.05,c[1],0.7),oo({net:'con'})); put('cs_content','g'+c[1],ball(c[0],0.09,c[1],0.4),oo({net:'con',op:0.18,nopick:true,ro:8})); });
  put('cs_content','p',arc(V1(1),V4(1),0.008,'#ff5d8f',0.1,1.2),oo({kind:'path',net:'con'})); put('cs_content','p2',arc(V1(1),MT(1),0.008,'#4cc9f0',0.1,1.2),oo({kind:'path',net:'con'}));
  put('cs_content','p3',arc(V1(-1),FFA,0.008,'#ffd166',0.1,1.2),oo({kind:'path',net:'con'})); put('cs_content','v',ball(V1(1),0.03,'#e9f1fb',0.4),oo({net:'con'})); put('cs_content','v',ball(V1(-1),0.03,'#e9f1fb',0.4),oo({net:'con'}));
  // self: body inside (insula), body ownership (premotor), being in the body (TPJ), the story (midline)
  [AINS(1),AINS(-1),CX.pm(1),TPJ,MPFC(1),PCC(1)].forEach(function(p){ put('cs_self','n',ball(p,0.042,SLF,0.65),oo({net:'self'})); });
  put('cs_self','g',ball(TPJ,0.085,SLF,0.4),oo({net:'self',op:0.18,nopick:true,ro:8}));
  [[MPFC(1),PCC(1)],[AINS(1),CX.pm(1)],[AINS(-1),TPJ],[PCC(1),TPJ]].forEach(function(e: any){ put('cs_self','p',arc(e[0],e[1],0.009,SLF,0.12,1),oo({kind:'path',net:'self'})); });
  // binding: loops from the thalamus to each content area, and across the corpus callosum
  put('cs_unity','t',ball(THAL(1),0.05,UNI,0.7),xo({lv:'origin'})); put('cs_unity','t',ball(THAL(-1),0.05,UNI,0.7),xo({lv:'origin'}));
  CON.forEach(function(c){ put('cs_unity','p',arc(V(c[0]).x<0?THAL(-1):THAL(1),c[0],0.009,UNI,0.1,1.4),xo({kind:'path',lv:'origin'})); put('cs_unity','n',ball(c[0],0.036,c[1],0.6),xo({lv:'origin'})); });
  [0.42,0.02,-0.38].forEach(function(u){ put('cs_unity','c',arc(sp(lat(u,0.55),1),sp(lat(u,0.55),-1),0.009,UNI,0.1,1.4),xo({kind:'path',lv:'origin'})); });
  put('cs_unity','p',arc(V4(1),MT(1),0.008,UNI,0.1,1.4),xo({kind:'path',lv:'origin'})); put('cs_unity','p',arc(MT(1),AUD,0.008,UNI,0.1,1.4),xo({kind:'path',lv:'origin'}));
  // will: prefrontal choice, parietal intention, SMA preparation, motor action
  [1,-1].forEach(function(s){ put('cs_will','s',ball(SMA(s),0.045,WIL,0.7),xo({lv:'origin'})); put('cs_will','s',ball(PSMA(s),0.038,WIL,0.6),xo({lv:'origin'})); });
  put('cs_will','g',ball(SMA(1),0.09,WIL,0.4),xo({lv:'origin',op:0.18,nopick:true,ro:8}));
  [DLPFC(1),PPC(1),M1].forEach(function(p){ put('cs_will','n',ball(p,0.04,WIL,0.6),xo({lv:'origin'})); });
  [[DLPFC(1),PSMA(1)],[PSMA(1),SMA(1)],[SMA(1),M1],[PPC(1),SMA(1)]].forEach(function(e: any){ put('cs_will','p',arc(e[0],e[1],0.01,WIL,0.1,1.3),xo({kind:'path',lv:'origin'})); });
  // the seat: places proposed over the centuries
  put('cs_seat','pin',ball(PIN,0.04,SEA,0.8),xo({lv:'origin'})); put('cs_seat','g',ball(PIN,0.09,SEA,0.4),xo({lv:'origin',op:0.2,nopick:true,ro:8}));
  put('cs_seat','core',ball(S(0.12,0,-0.2),0.05,SEA,0.6),xo({lv:'origin'})); put('cs_seat','core',ball(THAL(-1),0.045,SEA,0.6),xo({lv:'origin'}));
  put('cs_seat','hz',ball(CX.pa(1),0.05,HZ,0.6),xo({lv:'origin'})); put('cs_seat','hz',ball(CX.oc(1),0.05,HZ,0.6),xo({lv:'origin'})); put('cs_seat','fr',ball(CX.pf(1),0.05,GO,0.6),xo({lv:'origin'}));
  // the hard problem: every correlate can be mapped
  [V4(1),MT(1),AUD,S1,AINS(-1),PCC(1),DLPFC(1),CM(1),FFA].forEach(function(p){ put('cs_hard','n',ball(p,0.032,HRD,0.6),xo({lv:'origin'})); });
  [[V4(1),DLPFC(1)],[AUD,PCC(1)],[S1,CM(1)],[FFA,AINS(-1)]].forEach(function(e: any){ put('cs_hard','p',arc(e[0],e[1],0.007,HRD,0.12,0.9),xo({kind:'path',lv:'origin'})); });
  flush();

  /* ---------- how the mind works view */
  var ML={mol:R.cs_lvmol.color,neu:R.cs_lvneu.color,cir:R.cs_lvcir.color,net:R.cs_lvnet.color}, GAB='#4361ee';
  function mo(o){ return Object.assign({lv:'mindw'},o||{}); }
  function rdir(){ var u,v; do { u=rr(-0.85,0.85); v=rr(-0.35,0.85); } while(u*u+v*v>0.92); return lat(u,v); }
  // level 1: a patch of cortex magnified, sprinkled with synapses
  var PATCH=sp(lat(0.25,0.6),1,0.01), PN=V(PATCH).sub(BRAIN_C).normalize();
  for(var mi=0;mi<70;mi++){ var off=new THREE.Vector3(rr(-1,1),rr(-1,1),rr(-1,1)); off.sub(PN.clone().multiplyScalar(off.dot(PN))); if(off.length()>1) off.normalize(); off.multiplyScalar(0.13);
    put('cs_lvmol',mi%3?'g':'b',ball(V(PATCH).add(off),0.009,mi%3?ML.mol:GAB,0.8),mo({net:'mol'})); }
  var ring=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.008,8,48),tmat(ML.mol,{emissive:ML.mol,emissiveIntensity:0.6})); ring.position.copy(V(PATCH)); ring.lookAt(V(PATCH).add(PN));
  put('cs_lvmol','r',ring,mo({net:'mol'}));
  put('cs_lvmol','h',ball(PATCH,0.15,ML.mol,0.3),mo({net:'mol',op:0.12,nopick:true,ro:8}));
  // level 2: neurons scattered through the cortex, a few signalling
  var NP=[]; for(var ni=0;ni<56;ni++){ var p=sp(rdir(),ni%2?1:-1,-0.04); NP.push(V(p)); put('cs_lvneu','n',ball(p,0.016,ML.neu,0.6),mo({net:'neu'})); }
  for(var nj=0;nj<NP.length;nj+=3){ var a=NP[nj], best=null, bd=9; NP.forEach(function(q){ var d=a.distanceTo(q); if(d>0.05 && d<bd){ bd=d; best=q; } }); if(best && bd<0.5) put('cs_lvneu','p',pulse([a,a.clone().lerp(best,0.5).lerp(BRAIN_C,0.06),best],0.006,ML.neu,0.08,1.6),mo({kind:'path',net:'neu'})); }
  // level 3: circuits (hippocampal loop, basal ganglia loop, cerebellar loop)
  var ENT=function(s){ return [s*0.32,-0.25,0.0]; }, PONS=S(0.3,0,0.6), CBN=[cbc.x+0.2,cbc.y+0.05,cbc.z];
  [1,-1].forEach(function(s){
    put('cs_lvcir','p',pulse([HIP(s),[s*0.34,-0.2,-0.12],ENT(s),[s*0.26,-0.12,-0.08],HIP(s)],0.011,ML.cir,0.1,1.2),mo({kind:'path',net:'cir'}));
    put('cs_lvcir','n',ball(HIP(s),0.035,ML.cir,0.6),mo({net:'cir'})); put('cs_lvcir','n',ball(ENT(s),0.028,ML.cir,0.6),mo({net:'cir'}));
    put('cs_lvcir','p',pulse([CX.pm(s),STR(s),THAL(s),CX.pm(s)],0.011,ML.cir,0.1,1.2),mo({kind:'path',net:'cir'}));
    put('cs_lvcir','n',ball(STR(s),0.035,ML.cir,0.6),mo({net:'cir'})); put('cs_lvcir','n',ball(THAL(s),0.035,ML.cir,0.6),mo({net:'cir'}));
  });
  put('cs_lvcir','p',pulse([CX.pm(-1),[-0.1,0.0,0.05],PONS,CBN,[-0.1,0.02,-0.15],THAL(-1),CX.pm(-1)],0.011,ML.cir,0.1,1.2),mo({kind:'path',net:'cir'}));
  put('cs_lvcir','n',ball(CBN,0.04,ML.cir,0.6),mo({net:'cir'}));
  // level 4: long-range networks
  [1,-1].forEach(function(s){ [[MPFC(s),PCC(s)],[DLPFC(s),PPC(s)],[AINS(s),DACC(s)],[FEF(s),IPS(s)],[PCC(s),ANG(s)]].forEach(function(e: any){ put('cs_lvnet','l',arc(e[0],e[1],0.011,ML.net,0.12,1),mo({kind:'path',net:'net'})); });
    [MPFC(s),PCC(s),DLPFC(s),PPC(s),AINS(s),FEF(s)].forEach(function(p){ put('cs_lvnet','n',ball(p,0.03,ML.net,0.6),mo({net:'net'})); }); });
  [0.4,-0.1].forEach(function(u){ put('cs_lvnet','c',arc(sp(lat(u,0.6),1),sp(lat(u,0.6),-1),0.01,ML.net,0.12,1),mo({kind:'path',net:'net'})); });
  // principles, shown when selected
  var PRC=R.cs_predict.color, LRN=R.cs_learn.color, AUT=R.cs_auto.color, FEL=R.cs_feel.color, EMG=R.cs_emerge.color, VTA=function(s){ return S(0.06,s*0.25,0.35); }, VMPFC=function(s){ return [s*0.08,-0.02,0.8]; };
  // prediction: top-down predictions and bottom-up errors, the cerebellum and the dopamine system
  [1,-1].forEach(function(s){ put('cs_predict','d',pulse([DLPFC(s),PPC(s),V2(s),V1(s)],0.011,PRC,0.12,1.2),xo({kind:'path',lv:'mindw'})); put('cs_predict','u',pulse([V1(s),V4(s),LTC(s),DLPFC(s)],0.008,GO,0.1,1.6),xo({kind:'path',lv:'mindw'}));
    put('cs_predict','n',ball(DLPFC(s),0.04,PRC,0.6),xo({lv:'mindw'})); put('cs_predict','n',ball(V1(s),0.035,PRC,0.6),xo({lv:'mindw'}));
    put('cs_predict','v',ball(VTA(s),0.03,GO,0.7),xo({lv:'mindw'})); put('cs_predict','p',pulse([VTA(s),[s*0.15,0.0,0.15],STR(s)],0.009,GO,0.1,1.4),xo({kind:'path',lv:'mindw'})); });
  put('cs_predict','c',ball(CBN,0.05,PRC,0.6),xo({lv:'mindw'}));
  // learning: hippocampus, motor cortex, cerebellum and strengthening links
  [1,-1].forEach(function(s){ put('cs_learn','h',ball(HIP(s),0.045,LRN,0.7),xo({lv:'mindw'})); put('cs_learn','g',ball(HIP(s),0.085,LRN,0.4),xo({lv:'mindw',op:0.18,nopick:true,ro:8}));
    put('cs_learn','p',arc(HIP(s),CX.te(s),0.012,LRN,0.1,1.4),xo({kind:'path',lv:'mindw'})); put('cs_learn','p',arc(HIP(s),CX.pf(s),0.01,LRN,0.1,1.4),xo({kind:'path',lv:'mindw'})); });
  put('cs_learn','m',ball(M1,0.04,LRN,0.6),xo({lv:'mindw'})); put('cs_learn','m',ball(CBN,0.045,LRN,0.6),xo({lv:'mindw'}));
  // habits: prefrontal hands over to the basal ganglia and cerebellum
  [1,-1].forEach(function(s){ put('cs_auto','b',ball(STR(s),0.05,AUT,0.7),xo({lv:'mindw'})); put('cs_auto','g',ball(STR(s),0.09,AUT,0.4),xo({lv:'mindw',op:0.18,nopick:true,ro:8}));
    put('cs_auto','p',pulse([CX.pm(s),STR(s),THAL(s),CX.pm(s)],0.011,AUT,0.1,1.4),xo({kind:'path',lv:'mindw'})); put('cs_auto','f',ball(DLPFC(s),0.035,'#90a4ae',0.3),xo({lv:'mindw'})); });
  put('cs_auto','c',ball(CBN,0.05,AUT,0.6),xo({lv:'mindw'}));
  // reason and emotion: amygdala, insula and ventromedial prefrontal cortex
  [1,-1].forEach(function(s){ put('cs_feel','a',ball(AMY(s),0.045,FEL,0.7),xo({lv:'mindw'})); put('cs_feel','v',ball(VMPFC(s),0.045,'#ffd166',0.7),xo({lv:'mindw'})); put('cs_feel','i',ball(AINS(s),0.038,'#f15bb5',0.6),xo({lv:'mindw'}));
    put('cs_feel','p',arc(AMY(s),VMPFC(s),0.011,FEL,0.1,1.4),xo({kind:'path',lv:'mindw'})); put('cs_feel','p',arc(AINS(s),VMPFC(s),0.009,'#f15bb5',0.1,1.4),xo({kind:'path',lv:'mindw'})); });
  // emergence: one point from each level, joined
  var EP=[PATCH,NP[4],NP[11],HIP(1),STR(-1),MPFC(1),PCC(-1),DLPFC(1),PPC(-1)];
  EP.forEach(function(p,i){ put('cs_emerge','n',ball(p,i<3?0.025:0.035,EMG,0.6),xo({lv:'mindw'})); });
  for(var ei=0;ei<EP.length-1;ei++) put('cs_emerge','p',arc(EP[ei],EP[ei+1],0.008,EMG,0.12,1),xo({kind:'path',lv:'mindw'}));
  flush();

  /* ---------- label points and stations */
  function A(id,p){ csAnch[id]={p:V(p),n:null}; }
  A('cs_states',[0,0.8,0]); A('cs_aras',S(0.2,1.6,-0.4)); A('cs_cthal',[0.09,0.22,-0.04]); A('cs_pci',cc.clone().add(nrm.clone().multiplyScalar(0.1)));
  A('cs_moment',[0.22,0.13,1.24]); A('cs_sweep',EYE(1)); A('cs_recur',V2(1)); A('cs_hotzone',sp(lat(-0.55,0.32),1,0.06)); A('cs_ignite',DLPFC(1)); A('cs_thalcx',PUL(1)); A('cs_claustrum',[0.45,0.14,0.05]); A('cs_cbl',[cbc.x+0.25,cbc.y+cbs.y*0.6,cbc.z-0.1]);
  A('cs_covert',SMA(1)); A('cs_blind',MT(-1)); A('cs_split',cut[3].clone().add(new THREE.Vector3(0,0.12,0))); A('cs_networks',[0,0.85,0]); A('cs_dmn',PCC(1)); A('cs_cen',DLPFC(1)); A('cs_sal',AINS(1)); A('cs_dan',FEF(1)); A('cs_meta',FPC(1));
  stations('cs_aras',[['Reticular core (upper brainstem)',S(0.14,0.5,-0.4)],['Route 1: through the thalamus',CM(-1)],['Route 2: hypothalamus and basal forebrain',BF(1)],['Cortex switched on',CX.pa(1)]]);
  stations('cs_cthal',[['Intralaminar nuclei',CM(-1)],['To the frontal cortex',CX.pf(1)],['To the striatum',STR(-1)],['Loops with the cortex',CX.pa(-1)]]);
  stations('cs_pci',[['The zap: a magnetic pulse',ztg],['The echo spreads, or stays local',CX.pa(1)]]);
  stations('cs_sweep',[['Optic chiasm',CHI],['Thalamus relay (LGN)',LGN(-1)],['Primary visual cortex (V1)',V1(1)],['V4: shape and color',V4(-1)],['Word area (left fusiform)',VW(1)]]);
  stations('cs_recur',[['Feedback to V1',V1(-1)],['Word area talks back',VW(1)],['Parietal: where it is',CX.pa(1)]]);
  stations('cs_hotzone',[['Parietal: space and attention',CX.pa(-1)],['Temporal: objects and faces',LTC(1)],['Occipital: vision',CX.oc(1)]]);
  stations('cs_ignite',[['Prefrontal hub',DLPFC(-1)],['Parietal hub',IPS(1)],['Anterior cingulate',ACC(1)],['Language: you can say it',BROCA],['Across the corpus callosum',[0,0.48,0.45]]]);
  stations('cs_thalcx',[['Pulvinar',PUL(-1)],['Loops to the visual areas',V4(1)],['Loops to the frontal cortex',DLPFC(1)]]);
  stations('cs_claustrum',[['Claustrum (beneath the insula)',[-0.43,0.02,0.05]],['Wired to almost every area',CX.pm(1)]]);
  stations('cs_cbl',[['~69 billion neurons',[cbc.x-0.2,cbc.y,cbc.z+cbs.z*0.6]],['Parallel modules',[cbc.x,cbc.y+cbs.y,cbc.z-cbs.z*0.3]]]);
  stations('cs_blind',[['Damaged V1 (right side): blind on the left',V1(-1)],['Superior colliculus (midbrain)',SC(1)],['Pulvinar (thalamus)',PUL(-1)],['MT: motion area',MT(1)],['Amygdala: emotional faces',AMY(-1)]]);
  stations('cs_split',[['The cut: no sharing across',cut[1]],['Left hemisphere: can say what it saw',BROCA],['Right hemisphere: sees the left side',V1(-1)]]);
  stations('cs_covert',[['“Imagine tennis”: supplementary motor area',SMA(-1)],['“Imagine your home”: spatial areas',PPC(1)],['Parahippocampal cortex',PPA(-1)],['Hearing the instruction',AUD]]);
  stations('cs_dmn',[['Medial prefrontal cortex',MPFC(1)],['Posterior cingulate and precuneus',PCC(-1)],['Angular gyrus',ANG(1)],['Lateral temporal cortex',LTC(-1)],['Hippocampus',HIP(1)]]);
  stations('cs_cen',[['Dorsolateral prefrontal cortex',DLPFC(-1)],['Posterior parietal cortex',PPC(1)]]);
  stations('cs_sal',[['Anterior insula',AINS(-1)],['Dorsal anterior cingulate',DACC(1)],['Switches the networks',[0.3,0.35,0.15]]]);
  stations('cs_dan',[['Frontal eye field',FEF(-1)],['Intraparietal sulcus',IPS(1)],['Temporoparietal junction (right)',TPJ],['Inferior frontal (right)',IFG]]);
  stations('cs_meta',[['Frontopolar cortex',FPC(-1)],['Works with the cingulate',DACC(1)]]);
  A('cs_origin',[0,0.85,0]); A('cs_power',S(0.1,1.7,-0.45)); A('cs_content',MT(1)); A('cs_self',TPJ); A('cs_unity',[0.14,0.3,-0.05]); A('cs_will',SMA(1)); A('cs_seat',[0,0.5,-0.15]); A('cs_hard',sp([0.05,0.85,0.55],-1));
  stations('cs_power',[['Upper brainstem core (top of the pons)',S(0.2,0.5,-0.4)],['Central thalamus',CM(-1)],['Signals switch on the cortex',CX.pa(1)]]);
  stations('cs_content',CON.map(function(c){ return [c[2],c[0]]; }));
  stations('cs_unity',[['Thalamus: hub of the loops',THAL(-1)],['Loops to each area',MT(1)],['Corpus callosum: joining both halves',[0,0.48,0.1]]]);
  stations('cs_self',[['Insula: the body from within',AINS(-1)],['Temporoparietal junction: being in your body',TPJ],['Premotor: this body is mine',CX.pm(1)],['Midline: your own story',MPFC(1)]]);
  stations('cs_will',[['Prefrontal: weighing choices',DLPFC(1)],['Pre-SMA and SMA: preparing to act',SMA(-1)],['Parietal: the wish to move',PPC(1)],['Motor cortex: the movement',M1]]);
  stations('cs_seat',[['Pineal gland (Descartes, 1649)',PIN],['Upper brainstem and thalamus (Penfield, 1950s)',S(0.12,0,-0.2)],['Back of the cortex: the “hot zone”',CX.oc(1)],['Front of the cortex',CX.pf(1)]]);
  stations('cs_hard',[['Activity here goes along with experience',V4(1)],['… and here, and here',DLPFC(1)],['Yet why is it felt?',[0,0.95,0.1]]]);
  // labels for each layer of the origin view
  var orl={pow:[['Upper brainstem core',S(0.2,0.5,-0.4),POW],['Central thalamus',CM(1),POW]],con:CON.map(function(c){ return [c[2],c[0],c[1]]; }),
    self:[['Insula: the body from within',AINS(-1),SLF],['Temporoparietal junction',TPJ,SLF],['Premotor: this body is mine',CX.pm(1),SLF],['Midline: thinking about yourself',PCC(1),SLF]]};
  Object.keys(orl).forEach(function(k){ orl[k].forEach(function(st){ csOrStn.push({el:lbl(st[0],st[2]),p:V(st[1]),n:null,ly:k}); }); });
  A('cs_mind',[0,0.85,0]); A('cs_lvmol',PATCH.clone?PATCH.clone().add(PN.clone().multiplyScalar(0.05)):PATCH); A('cs_lvneu',NP[6]); A('cs_lvcir',[0.1,0.34,-0.05]); A('cs_lvnet',PPC(-1)); A('cs_lvall',[0,0.95,-0.1]);
  A('cs_predict',V1(1)); A('cs_learn',CX.te(1)); A('cs_auto',STR(-1)); A('cs_feel',AMY(1)); A('cs_emerge',sp([0.05,0.85,0.55],1));
  stations('cs_lvmol',[['Synapses: about 100 trillion',PATCH],['Glutamate excites (green), GABA calms (blue)',V(PATCH).add(PN.clone().multiplyScalar(0.02)).add(new THREE.Vector3(0,-0.15,0))]]);
  stations('cs_lvneu',[['Neurons fire, or stay quiet',NP[2]],['Signals pass to neighbors',NP[9]]]);
  stations('cs_lvcir',[['Hippocampal loop: places and memories',HIP(-1)],['Basal ganglia loop: choosing actions',STR(1)],['Thalamus',THAL(1)],['Cerebellar loop: timing',CBN]]);
  stations('cs_lvnet',[['Default mode: memory and reflection',PCC(1)],['Executive: tasks and goals',DLPFC(-1)],['Salience: what matters',AINS(1)],['Attention',FEF(-1)]]);
  stations('cs_predict',[['Predictions flow down',PPC(1)],['Errors flow up',LTC(-1)],['Cerebellum: predicts your own movements',CBN],['Dopamine: better or worse than expected',VTA(1)]]);
  stations('cs_learn',[['Hippocampus: new memories',HIP(-1)],['Stored in the cortex',CX.te(1)],['Motor cortex and cerebellum: skills',M1]]);
  stations('cs_auto',[['Basal ganglia: habits',STR(1)],['Prefrontal: needed less with practice',DLPFC(-1)],['Cerebellum: smooth timing',CBN]]);
  stations('cs_feel',[['Amygdala: what matters',AMY(-1)],['Insula: body feelings',AINS(1)],['Ventromedial prefrontal: value and choice',VMPFC(-1)]]);
  stations('cs_emerge',[['Molecules',PATCH],['Neurons',NP[11]],['Circuits',HIP(1)],['Networks',PCC(-1)]]);
  var mll={neu:[['Firing neuron',NP[2],ML.neu],['Quiet neuron',NP[17],ML.neu]],
    cir:[['Hippocampal loop',HIP(1),ML.cir],['Basal ganglia loop',STR(1),ML.cir],['Cerebellar loop',CBN,ML.cir]],
    net:[['Default mode',PCC(1),ML.net],['Executive',DLPFC(-1),ML.net],['Salience',AINS(1),ML.net]]};
  Object.keys(mll).forEach(function(k){ mll[k].forEach(function(st){ csMlStn.push({el:lbl(st[0],st[2]),p:V(st[1]),n:null,ly:k}); }); });
  // labels for each state
  var stl={wake:[['Prefrontal and parietal: richly connected','prefrontal'],['Thalamus: gate open',THAL(1)],['Arousal system: on',S(0.25,1.4,-0.3)]],
    lis:[['Front of the pons: motor pathways cut',S(0.36,0.4,0.9)],['Cortex: fully aware','parietal'],['Midbrain: eye movements spared',S(0.02,1.3,0.4)]],
    rem:[['Visual and emotional areas: vivid','occipital'],['Prefrontal: quieter','prefrontal'],['Pons: switches on REM',S(0.36,1.3,0.1)]],
    mcs:[['Thalamus–cortex loops: partly working',THAL(1)],['Default mode hubs: partly connected',PCC(-1)],['Language areas: may follow commands','wernicke']],
    uws:[['Brainstem working: eyes open, sleep cycles',S(0.25,1.4,-0.3)],['Frontal and parietal networks: disconnected','parietal'],['Islands of activity in sensory areas','auditory']],
    nrem:[['Cortex: bursts and silences','premotor'],['Prefrontal: deeply quiet','prefrontal'],['Thalamus: gate closed',THAL(1)]],
    anes:[['Front–back communication broken','parietal'],['Thalamus: quieted',THAL(1)],['Prefrontal: switched off','prefrontal']],
    coma:[['Upper brainstem: arousal core damaged',S(0.18,1.2,-0.5)],['Cortex: not switched on','parietal']]};
  Object.keys(stl).forEach(function(k){ stl[k].forEach(function(st){ var p,n=null; if(typeof st[1]==='string'){ p=cxp(st[1]); n=anchors[st[1]]&&anchors[st[1]].n?anchors[st[1]].n.clone():null; } else p=V(st[1]);
    csStStn.push({el:lbl(st[0],R[CS_ST[k].id].color),p:p,n:n,st:k}); }); });
  // labels that follow the moment of awareness
  [['Eyes: light arrives',EYE(1),0,70,'both'],['Thalamus relay (LGN)',LGN(-1),22,110,'both'],['Primary visual cortex',V1(1),55,180,'both'],['Shapes and letters (V4)',V4(-1),90,230,'both'],['Word area: “a word!”',VW(1),130,300,'both'],
   ['Feedback loops bind it',V2(1),170,300,'both'],['Prefrontal hub ignites',DLPFC(-1),285,600,'seen'],['Parietal hub holds it',IPS(1),310,600,'seen'],['Language: ready to say it',BROCA,370,600,'seen'],['Activity fades: not seen',CX.pa(1),285,480,'unseen']].forEach(function(st){
    csPhStn.push({el:lbl(st[0],st[4]==='seen'?GO:(st[4]==='unseen'?'#90a4ae':BL)),p:V(st[1]),n:null,a:st[2],b:st[3],cond:st[4]}); });
  setCSAnchors();
}
function setCSAnchors(){ CS_IDS.forEach(function(id){ var a=(R[id].lv===csv && !R[id].st)?csAnch[id]:null; if(a) anchors[id]={p:a.p,n:a.n}; else delete anchors[id]; }); }
function csLabelOK(id){
  if(!csBuilt || !anchors[id] || R[id].lv!==csv) return false;
  var s=csSel(); if(s) return s===id;
  if(csv==='moment' && csT>0) return selected===id;
  if(id==='cs_pci') return selected===id || csZapT>=0;
  if(csv==='mindw' && csMl!=='all') return R[id].ml===csMl || selected===id;
  return CS_OVERS.indexOf(id)<0 || selected===id;
}
// activity of brain regions during the moment of awareness
function csMomAct(id,t){
  var s=csSeen, e=csEnv, b=0.14;
  switch(id){
    case 'occipital': return b+0.7*e(t,45,75,220,420)+(s?0.25*e(t,300,360,600,700):0);
    case 'temporal': return b+0.6*e(t,100,160,300,480)+(s?0.25*e(t,300,360,600,700):0);
    case 'wernicke': return b+(s?0.6*e(t,330,400,600,700):0.12*e(t,150,220,240,320));
    case 'parietal': return b+(s?0.75*e(t,270,320,600,700):0.25*e(t,170,230,260,340));
    case 'prefrontal': return b+(s?0.8*e(t,290,340,600,700):0.08*e(t,200,260,280,350));
    case 'premotor': case 'broca': return b+(s?0.6*e(t,320,390,600,700):0);
    case 'motor': return b+(s?0.3*e(t,400,480,600,700):0);
    case 'thalamus': return 0.2+0.5*e(t,15,35,150,260)+(s?0.4*e(t,270,320,600,700):0);
    case 'cingulate': return 0.18+(s?0.6*e(t,300,360,600,700):0);
    case 'hippocampus': return 0.18+(s?0.4*e(t,380,460,600,700):0);
    default: return CORTEX_IDS.indexOf(id)>=0?b:null;
  }
}
// the brain's echo after a zap: varied and widespread when conscious, simple and local when not
function csZapResp(id,t){
  if(t<0 || !csZapTarget || !anchors[id]) return 0;
  var st=CS_ST[csState], d=anchors[id].p.distanceTo(csZapTarget), k=CORTEX_IDS.indexOf(id), j=((k*37)%11)/11;
  if(st.pci==null) return d<0.4?0.12*Math.exp(-Math.pow((t-0.08)/0.1,2)):0;
  if(st.pci>=0.31){ var dl=0.1+d*0.3+j*0.25, sg=(k%2?1:-0.7); return 0.42*sg*Math.exp(-Math.pow((t-dl)/0.13,2))+0.22*-sg*Math.exp(-Math.pow((t-dl-0.45)/0.15,2)); }
  return (d<0.7?0.55*(1-d/0.7):0)*Math.exp(-Math.pow((t-0.18)/0.22,2));
}
function csHeatCortex(vals){ var st=CORTEX_IDS.map(function(id){ return slHeat(vals[id]); });
  cortexMeshes.forEach(function(m){ var col=m.geometry.attributes.color, fr=m.userData.faceReg, vr=m.userData.vReg, v2=m.userData.vReg2, vm=m.userData.vMix, fu=m.userData.fUni, a=col.array; for(var f=0;f<fr.length;f++){ if(fu[f]){ var cq=st[vr[f*3]], o=f*9; a[o]=a[o+3]=a[o+6]=cq[0]; a[o+1]=a[o+4]=a[o+7]=cq[1]; a[o+2]=a[o+5]=a[o+8]=cq[2]; } else for(var kq=0,o=f*9;kq<3;kq++,o+=3){ var cr=cCol(st,vr,v2,vm,f*3+kq); a[o]=cr[0]; a[o+1]=cr[1]; a[o+2]=cr[2]; } } col.needsUpdate=true; }); }
function csDeep(get){ var NEU=[0.72,0.76,0.84];
  BRAIN_IDS.forEach(function(id){ var r=R[id]; if(r.kind==='cortex' || r.kind==='cover') return; var v=get(id), c=v==null?NEU:slHeat(v), k=v==null?0:0.25, seen=[];
    r.meshes.forEach(function(m){ if(m.userData.keep || seen.indexOf(m.material)>=0) return; seen.push(m.material); m.material.color.setRGB(c[0],c[1],c[2]); m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k); m.material.userData.seOp=v==null?0.12:0.85; }); }); }
function csLevel(u){
  var sel=csSel(), w;
  if(u.lv!==csv) return 0;
  if(u.role==='extra') return sel===u.region?1:0;
  if(sel && R[sel].lv===csv){ if(u.region===sel) return 1; w=(CS[sel] && CS[sel].with)||[]; return w.indexOf(u.region)>=0?0.85:((u.role==='lesion'||u.role==='coil')?0:0.1); }
  if(csv==='states'){ var st=CS_ST[csState];
    if(u.role==='lesion') return u.st===csState?1:0;
    if(u.role==='coil') return (selected==='cs_pci' || csZapT>=0)?1:0;
    if(u.role==='aras') return csState==='coma'?0.06:clamp(0.15+0.85*st.x,0,1);
    if(u.role==='cthal') return clamp(0.1+0.9*(st.x+st.y)/2,0,1);
    return 0.5; }
  if(csv==='moment'){
    if(u.region==='cs_cbl') return selected==='cs_cbl'?1:0.28;
    if(csT<=0 && !csPlaying) return u.cond==='seen'?0.35:0.5;
    if(!u.env) return 0.4;
    if(u.cond==='seen' && !csSeen) return u.floor;
    var e=csEnv(csT,u.env[0],u.env[1],u.env[2],u.env[3])*(csSeen?1:u.uamp); return Math.max(u.floor,e); }
  if(csv==='networks'){
    if(u.net==='dmn') return 0.12+0.88*csSw;
    if(u.net==='cen' || u.net==='dan') return 0.12+0.88*(1-csSw);
    if(u.net==='sal') return 0.35+0.65*csSal;
    if(u.net==='salsw') return csSal;
    return 0.55; }
  if(csv==='origin') return u.net===csOr?1:0.12;
  if(csv==='mindw') return csMl==='all'?0.7:(u.net===csMl?1:0.1);
  return 0.5;
}
function applyMindColors(){
  if(!csBuilt) return;
  if(csv==='states'){ var tz=csZapT, vals={};
    CORTEX_IDS.forEach(function(id){ var v=csAct[id]!=null?csAct[id]:CS_ACT.base[csState]; if(tz>=0) v+=csZapResp(id,tz); vals[id]=v; });
    csHeatCortex(vals); csDeep(function(id){ return csAct[id]!=null?csAct[id]:null; });
  } else if(csv==='moment'){ var vm={}, idle=csT<=0 && !csPlaying;
    CORTEX_IDS.forEach(function(id){ vm[id]=idle?0.3:csMomAct(id,csT); }); csHeatCortex(vm); csDeep(function(id){ return idle?null:csMomAct(id,csT); });
  } else {
    cortexMeshes.forEach(function(m){ var col=m.geometry.attributes.color, a=col.array; for(var i=0;i<a.length;i+=3){ a[i]=0.62; a[i+1]=0.68; a[i+2]=0.8; } col.needsUpdate=true; });
    csDeep(function(){ return null; });
  }
  var hov=isCS(hovered)?hovered:null;
  for(var i=0;i<csMeshes.length;i++){ var m=csMeshes[i], u=m.userData, on=csLevel(u), h=hov===u.region && on>0.05;
    var key=on.toFixed(3)+(h?'h':''); if(key===u.key) continue; u.key=key; u.on=on;
    m.visible=on>0.02; if(!m.visible) continue;
    var c=mix(u.base,[0.45,0.48,0.58],0.75*(1-on)); if(h) c=mix(c,[1,1,1],0.3);
    m.material.color.setRGB(c[0],c[1],c[2]); var k=on*(u.kind==='path'?0.9:0.55); m.material.emissive.setRGB(c[0]*k,c[1]*k,c[2]*k);
    m.material.opacity=u.op0*(u.kind==='path'?0.08+0.92*on:0.25+0.75*on); m.material.depthWrite=on>0.9 && u.op0>=1; }
}
function csSetState(k){
  if(!CS_ST[k]) return; csState=k; csColDirty=true; csMoving=true;
  var st=CS_ST[k], r=R[st.id]; $('#csStT').textContent=r.name; $('#csStS').textContent=CS_ST_SUB[k];
  var pci=st.pci; $('#csPciF').style.width=(pci==null?0:Math.min(100,pci/0.7*100))+'%'; $('#csPciF').style.background=pci==null?'':(pci>=0.31?'var(--accent)':'#8d99ae');
  $('#csPciV').textContent=pci==null?'not measured':'~'+pci.toFixed(2)+(pci>=0.31?' · conscious':' · unconscious');
  var m=$('#csMap'); m.setAttribute('aria-valuenow',String(CS_ST_ORDER.indexOf(k))); m.setAttribute('aria-valuetext',r.name);
  csDrawMap(); kick();
}
function csZap(){ if(!csBuilt) return; csZapT=0; csColDirty=true; kick(2500); }
function csSetView(v,keep?){
  if(v===csv) return; csv=v;
  [['#cvSt','states'],['#cvMo','moment'],['#cvNw','networks'],['#cvOr','origin'],['#cvMw','mindw']].forEach(function(b){ var on=b[1]===v; $(b[0]).classList.toggle('on',on); $(b[0]).setAttribute('aria-selected',on?'true':'false'); });
  app.classList.toggle('cv-states',v==='states'); app.classList.toggle('cv-moment',v==='moment'); app.classList.toggle('cv-networks',v==='networks'); app.classList.toggle('cv-origin',v==='origin'); app.classList.toggle('cv-mindw',v==='mindw');
  if(v!=='moment') csPlaying=false; if(v!=='states'){ csZapT=-1; if(csRipple) csRipple.visible=false; } if(v!=='networks' && csSwP<1){ csSwP=1; csSw=csIn?1:0; csSal=0; }
  setCSAnchors();
  if(!keep && isCS(selected) && R[selected].lv!==v){ selected=null; panel.classList.remove('open'); app.classList.remove('panel-open'); }
  setHover(null); applyVisibility(); refreshUI(); layout(); csWaveKey=''; csColDirty=true; csDrawMap(); csDrawWave(); csSetPlayIcon();
  if(keep) return;
  if(sideLayout()) select(CS_OVER[v]); else resetView();
}
function csSetOr(k){ if(!CS_OR[k]) return; csOr=k;
  [['#csPow','pow'],['#csCon','con'],['#csSelf','self']].forEach(function(b){ var on=b[1]===k; $(b[0]).classList.toggle('on',on); $(b[0]).setAttribute('aria-selected',on?'true':'false'); });
  $('#csOrT').textContent=CS_OR[k][1]; $('#csOrS').textContent=CS_OR[k][2]; csColDirty=true; kick(); }
function csSetMl(k){ if(!CS_ML[k]) return; csMl=k;
  CS_ML_K.forEach(function(x,i){ var b=$('#csL'+i), on=x===k; b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false'); });
  $('#csMlT').textContent=(CS_ML_K.indexOf(k)+1)+'. '+CS_ML[k][1]; $('#csMlS').textContent=CS_ML[k][2]; csColDirty=true; kick(); }
function csSetIn(v,instant?){ csIn=v; $('#csIn').classList.toggle('on',v); $('#csOut').classList.toggle('on',!v); $('#csIn').setAttribute('aria-selected',v?'true':'false'); $('#csOut').setAttribute('aria-selected',v?'false':'true');
  $('#csNwT').textContent=v?'Looking inward: the default mode network':'Focusing outward: executive and attention networks';
  $('#csNwS').textContent=v?'Remembering, imagining and reflecting; task networks quiet down.':'Working on a task and attending to the world; the default mode network quiets.';
  csSwFrom=csSw; csSwP=(instant || !signalsOn)?1:0; if(csSwP>=1){ csSw=v?1:0; csSal=0; } csColDirty=true; kick(1800); }
function csSetPlayIcon(){ var b=$('#csPlay'); if(!b) return; b.innerHTML=csPlaying?'<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>':(csT>=600?'<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'); b.setAttribute('aria-label',csPlaying?'Pause':(csT>=600?'Replay':'Play the moment')); }
function csSetT(t){ csT=clamp(t,0,600); csColDirty=true; csUpdateMoText(); kick(); }
function csSetSeen(v){ csSeen=v; $('#csSeen').classList.toggle('on',v); $('#csUnseen').classList.toggle('on',!v); $('#csSeen').setAttribute('aria-selected',v?'true':'false'); $('#csUnseen').setAttribute('aria-selected',v?'false':'true'); csWaveKey=''; csMoTxt=''; csColDirty=true; csUpdateMoText(); kick(); }
function csUpdateMoText(){
  var ph=CS_PHASE[0]; for(var i=0;i<CS_PHASE.length;i++) if(csT>=CS_PHASE[i][0]) ph=CS_PHASE[i];
  var t=ph[1], s=ph[2]; if(t==='@'){ var M=csSeen?CS_PHASE_SEEN:CS_PHASE_UNSEEN; t=M[ph[0]][0]; s=M[ph[0]][1]; }
  if(csT<=0 && !csPlaying){ t='Press play to flash a word'; s=csSeen?'Shown long enough to be seen':'Shown for 30 ms, then covered by a mask'; }
  var txt=Math.round(csT)+'|'+t+'|'+s; if(txt===csMoTxt) return; csMoTxt=txt;
  $('#csMoT').textContent=(csT>0||csPlaying?Math.round(csT)+' ms · ':'')+t; $('#csMoS').textContent=s;
  var w=$('#csWave'); if(!csPlaying || w._t!==t){ w._t=t; w.setAttribute('aria-valuenow',String(Math.round(csT))); w.setAttribute('aria-valuetext',Math.round(csT)+' milliseconds: '+t); }
}
function csCol(n){ return slDark()?n[0]:n[1]; }
function csDrawMap(){
  var c=$('#csMap'); if(!c || !c.getContext || !c.clientWidth) return; var F=slFitCanvas(c), g=F.g, w=F.w, h=F.h, L=16, B=14, T=4, Rt=6, pw=w-L-Rt, ph=h-B-T;
  var cs=getComputedStyle(app), ink=cs.getPropertyValue('--ink')||'#fff', mut=cs.getPropertyValue('--muted')||'#888', line=cs.getPropertyValue('--line')||'#ccc';
  g.clearRect(0,0,w,h);
  var gr=g.createLinearGradient?g.createLinearGradient(L,T+ph,L+pw,T):null; if(gr){ gr.addColorStop(0,'rgba(67,97,238,0.10)'); gr.addColorStop(1,'rgba(255,209,102,0.16)'); g.fillStyle=gr; g.fillRect(L,T,pw,ph); }
  g.strokeStyle=line; g.lineWidth=1; g.beginPath(); g.moveTo(L,T); g.lineTo(L,T+ph); g.lineTo(L+pw,T+ph); g.stroke();
  g.fillStyle=mut; g.font='600 10px system-ui, sans-serif'; g.textBaseline='alphabetic'; g.textAlign='right'; g.fillText('Wakefulness →',L+pw,h-2);
  g.save(); g.translate(10,T+ph); g.rotate(-Math.PI/2); g.textAlign='left'; g.fillText('Awareness →',0,0); g.restore();
  var X=function(x){ return L+6+(pw-12)*x; }, Y=function(y){ return T+ph-5-(ph-10)*y; };
  var boxes=[], order=[csState].concat(CS_ST_ORDER.filter(function(k){ return k!==csState; }));
  CS_ST_ORDER.forEach(function(k){ var st=CS_ST[k], x=X(st.x), y=Y(st.y), on=k===csState, col=R[st.id].color;
    if(on){ g.strokeStyle=col; g.lineWidth=2; g.beginPath(); g.arc(x,y,9,0,Math.PI*2); g.stroke(); }
    g.fillStyle=col; g.beginPath(); g.arc(x,y,on?6:4.5,0,Math.PI*2); g.fill(); boxes.push([x-5,y-5,x+5,y+5]); });
  order.forEach(function(k){ var st=CS_ST[k], x=X(st.x), y=Y(st.y), on=k===csState, txt=(w<480 && st.short)?st.short:st.lab;
    g.font=(on?'800 11px':'600 9.5px')+' system-ui, sans-serif'; var mt=g.measureText && g.measureText(txt), tw=(mt && mt.width) || txt.length*6;
    var left=st.x>0.55, x0=left?x-11-tw:x+11, bx=[x0-2,y-6,x0+tw+2,y+6];
    if(!on && boxes.some(function(b2){ return bx[0]<b2[2] && bx[2]>b2[0] && bx[1]<b2[3] && bx[3]>b2[1] && !(b2[0]===x-5 && b2[1]===y-5); })) return;
    boxes.push(bx); g.fillStyle=on?ink:mut; g.textBaseline='middle'; g.textAlign='left'; g.fillText(txt,x0,y); });
}
function csErp(t,seen){ function G(m,s){ return Math.exp(-Math.pow((t-m)/s,2)); }
  return 0.32*G(100,22)-0.45*G(170,28)-(seen?0.32:0.1)*G(210,40)+(seen?0.95*G(410,85):0.08*G(380,70)); }
function csDrawWave(){
  var c=$('#csWave'); if(!c || !c.getContext || !c.clientWidth) return; var F=slFitCanvas(c), g=F.g, w=F.w, h=F.h, L=8, Rt=8, top=14, bot=h-14, mid=(top+bot)/2+4, amp=(bot-top)*0.42;
  var cs=getComputedStyle(app), ink=cs.getPropertyValue('--ink')||'#fff', mut=cs.getPropertyValue('--muted')||'#888', line=cs.getPropertyValue('--line')||'#ccc';
  var X=function(t){ return L+(w-L-Rt)*t/600; }, col=csCol(csSeen?['#ffd60a','#b8860b']:['#90a4ae','#5c6b73']);
  g.clearRect(0,0,w,h);
  // the stimulus: word, then blank or mask
  g.font='700 9.5px system-ui, sans-serif'; g.textBaseline='middle';
  if(csSeen){ g.fillStyle=csCol(['#4cc9f0','#0b86b5']); g.fillRect(X(0),2,X(100)-X(0),8); g.fillStyle=mut; g.textAlign='left'; g.fillText('word shown',X(104),6); }
  else { g.fillStyle=csCol(['#4cc9f0','#0b86b5']); g.fillRect(X(0),2,X(33)-X(0),8); g.fillStyle=mut; g.fillRect(X(33),2,X(200)-X(33),8); g.textAlign='left'; g.fillText('mask',X(204),6); }
  g.strokeStyle=line; g.lineWidth=1; g.beginPath(); g.moveTo(L,mid); g.lineTo(w-Rt,mid); g.stroke();
  g.fillStyle=mut; g.textAlign='center'; g.textBaseline='alphabetic'; [0,100,200,300,400,500,600].forEach(function(t){ g.fillText(t===600?'600 ms':String(t),Math.min(w-18,X(t)),h-2); });
  for(var pass=0;pass<2;pass++){ g.strokeStyle=pass?col:line; g.lineWidth=pass?2:1.2; g.beginPath(); var end=pass?csT:600;
    for(var t=0;t<=end;t+=3){ var x=X(t), y=mid-csErp(t,csSeen)*amp; if(t===0) g.moveTo(x,y); else g.lineTo(x,y); } g.stroke(); }
  g.fillStyle=mut; g.font='700 9.5px system-ui, sans-serif'; g.textAlign='center';
  g.fillText('P1',X(100),mid-0.32*amp-4); g.fillText('N1',X(170),mid+0.45*amp+11); if(csSeen) g.fillText('P3b',X(410),mid-0.95*amp-4);
  var cx=X(csT); g.strokeStyle=ink; g.lineWidth=2; g.beginPath(); g.moveTo(cx,top-2); g.lineTo(cx,bot+2); g.stroke();
}
function csFrame(dt){
  if(!csBuilt) return;
  if(csSigWas!==signalsOn){ csSigWas=signalsOn; csColDirty=true; }
  var k=1-Math.exp(-dt*3), recolor=csColDirty;
  if(csv==='states'){
    var tg=CS_ACT[csState], md=0;
    for(var bi=0;bi<BRAIN_IDS.length;bi++){ var id=BRAIN_IDS[bi], v=tg[id]!=null?tg[id]:(R[id].kind==='cortex'?CS_ACT.base[csState]:null); if(v==null) continue; var o=csAct[id]; csAct[id]=o==null?v:o+(v-o)*k; md=Math.max(md,Math.abs(v-csAct[id])); }
    csMoving=md>0.002; if(csMoving) recolor=true;
    if(csZapT>=0){ csZapT+=dt; recolor=true; if(csZapT>2.4){ csZapT=-1; csColDirty=true; } }
    if(csRipple){ var zt=csZapT; csRipple.visible=zt>=0 && zt<0.6; if(csRipple.visible){ var sc=0.04+zt*0.55; csRipple.scale.set(sc,sc,sc); csRipple.material.opacity=0.9*(1-zt/0.6); } }
  } else if(csv==='moment'){
    if(csPlaying){ csT+=dt*60; if(csT>=600){ csT=600; csPlaying=false; csSetPlayIcon(); csColDirty=true; } recolor=true; csUpdateMoText(); }
    var wk=Math.round(csT)+(csSeen?'s':'u'); if(wk!==csWaveKey){ csWaveKey=wk; csDrawWave(); }
    if(csCard){ var tex=csT<=0 && !csPlaying?csCardTex.blank:(csSeen?(csT<100?csCardTex.word:csCardTex.blank):(csT<33?csCardTex.word:(csT<200?csCardTex.mask:csCardTex.blank))); if(csCard.material.map!==tex){ csCard.material.map=tex; csCard.material.needsUpdate=true; } }
  } else if(csv==='networks'){
    if(csSwP<1){ csSwP=Math.min(1,csSwP+dt/1.6); var e=csSwP<0.35?0:(csSwP-0.35)/0.65, sm=e*e*(3-2*e); csSw=csSwFrom+((csIn?1:0)-csSwFrom)*sm; csSal=Math.sin(Math.PI*Math.min(1,csSwP/0.75)); recolor=true; if(csSwP>=1) csColDirty=true; }
    else if(csSal!==0){ csSal=0; csColDirty=true; }
    var nk=Math.round(csSw*100)+'|'+(csSal>0.2); if(nk!==csNwKey){ csNwKey=nk; $('#csDmnF').style.width=Math.round(8+92*csSw)+'%'; $('#csCenF').style.width=Math.round(8+92*(1-csSw))+'%'; $('#csSalI').classList.toggle('on',csSal>0.2); }
  }
  csColT+=dt; if(recolor && (csColT>0.045 || csColDirty)){ csColT=0; csColDirty=false; applyMindColors(); }
  if(signalsOn){ for(var j=0;j<csPaths.length;j++){ var p=csPaths[j], u=p.userData; if(p.visible && u.tex && u.on>0.25) u.tex.offset.x-=dt*u.spd*(0.4+u.on); } }
}
function csBusy(){ return csv==='states'?(csMoving || csZapT>=0):(csv==='moment'?csPlaying:(csv==='networks'?csSwP<1:false)); }
function applyMindVis(){ if(!csBuilt) return; csG.visible=(mode==='mind'); if(csCard) csCard.visible=(mode==='mind' && csv==='moment'); }
function updateMindStations(taken){
  var sel=csSel();
  var lists: any[]=[[csStn,function(st){ return mode==='mind' && st.id===selected && R[st.id].lv===csv; }],
    [csStStn,function(st){ return mode==='mind' && csv==='states' && !sel && st.st===csState; }],
    [csPhStn,function(st){ return mode==='mind' && csv==='moment' && !sel && (csT>0 || csPlaying) && csT>=st.a && csT<=st.b && (st.cond==='both' || (st.cond==='seen')===csSeen); }],
    [csOrStn,function(st){ return mode==='mind' && csv==='origin' && !sel && st.ly===csOr; }],
    [csMlStn,function(st){ return mode==='mind' && csv==='mindw' && !sel && st.ly===csMl; }]];
  lists.forEach(function(L){ L[0].forEach(function(st){
    if(!showLabels || !L[1](st)){ setLbl(st.el,false); return; }
    if(st.n){ tmpD.copy(camera.position).sub(st.p).normalize(); if(st.n.dot(tmpD)<0.1){ setLbl(st.el,false); return; } }
    tmpV.copy(st.p).project(camera); if(tmpV.z>1){ setLbl(st.el,false); return; }
    var y=(-tmpV.y*0.5+0.5)*H, w=(st.el._w||(st.el._w=st.el.offsetWidth||100))+6, x=lblX(st.el,(tmpV.x*0.5+0.5)*W,y);
    if(y<labTop || y>labBot){ setLbl(st.el,false); return; }
    for(var i=0;i<taken.length;i++){ var t=taken[i]; if(Math.abs(x-t.x)<(w+t.w)/2 && Math.abs(y-t.y)<22){ setLbl(st.el,false); return; } }
    taken.push({x:x,y:y,w:w}); setLbl(st.el,true,x,y); }); });
}
function csPickAt(){
  var h=rc.intersectObjects(csPick.filter(function(m){ return m.visible && m.userData.on>0.12; }),false); if(h.length) return h[0].object.userData.region;
  if(csv==='networks') return null;
  if(csv==='origin' || csv==='mindw') return null;
  var hits=rc.intersectObjects(pickables.filter(function(m){ return m.visible; }),false); if(!hits.length) return null;
  if(csv==='states') return CS_ST[csState].id;
  if(csT<=0 && !csPlaying) return 'cs_moment';
  return csT<150?'cs_sweep':(csT<280?'cs_recur':(csSeen?'cs_ignite':'cs_recur'));
}
function mindFocus(r){
  if(r.st) return;
  var v=r.view||{az:20,el:12}, at=r.at?new THREE.Vector3(r.at[0],r.at[1],r.at[2]):BRAIN_C;
  tgt.az=tgt.az+wrap(v.az*Math.PI/180-tgt.az); tgt.el=v.el*Math.PI/180; tgt.zoom=r.zoom||1; CENTER_T.copy(at);
}
function enterMind(){
  buildMind(); csXrayBefore=xray; xrayTo(true);
  csbar.hidden=false; app.classList.add('bar-sl','bar-cs'); app.classList.toggle('cv-states',csv==='states'); app.classList.toggle('cv-moment',csv==='moment'); app.classList.toggle('cv-networks',csv==='networks'); app.classList.toggle('cv-origin',csv==='origin'); app.classList.toggle('cv-mindw',csv==='mindw');
  for(var ci=0;ci<csMeshes.length;ci++) csMeshes[ci].userData.key=null;
  csAct={}; csMoving=true; csColDirty=true; csMoTxt=''; csSetState(csState); csSetIn(csIn,true); csSetSeen(csSeen); csSetOr(csOr); csSetMl(csMl); csSetPlayIcon(); setCSAnchors();
  app.style.setProperty('--dbh',csbar.offsetHeight+'px'); csWaveKey='';
}
function leaveMind(){ csPlaying=false; csZapT=-1; if(csRipple) csRipple.visible=false; xrayTo(csXrayBefore); csbar.hidden=true; app.classList.remove('bar-sl','bar-cs','cv-states','cv-moment','cv-networks','cv-origin','cv-mindw'); }
function fillMind(r){
  var d=CS[r.id]||{}, tree=$('#pTree'); tree.hidden=false;
  if(d.stats){ var fx=el('div','facts'); d.stats.forEach(function(s){ var c=el('div'); c.appendChild(el('b',null,s[0])); c.appendChild(el('span',null,s[1])); fx.appendChild(c); }); tree.appendChild(fx); }
  senseList(r.hFuncs||'What it does',r.funcs);
  if(d.how) senseList('How it works',d.how,/^cs_(moment|pci|ignite|sweep|states|networks|covert|split|origin|power|will|mind|lvmol|lvneu|lvcir|predict|learn|auto|feel|emerge)$/.test(r.id));
  if(d.signs) senseList('What doctors look for',d.signs);
  if(d.deep) senseList('A deeper look',d.deep);
  if(d.theories){ tree.appendChild(el('h3',null,'Leading theories compared'));
    d.theories.forEach(function(t){ var c=el('div','cs-th'); c.style.setProperty('--c',t[1]); c.appendChild(el('b',null,t[0])); c.appendChild(el('small',null,t[2])); c.appendChild(el('p',null,t[3]));
      var sg=el('small'); sg.appendChild(el('strong',null,'Look for: ')); sg.appendChild(document.createTextNode(t[4])); c.appendChild(sg); tree.appendChild(c); });
    if(d.theoryNote) tree.appendChild(el('p','dmg',d.theoryNote)); }
  if(d.demo || d.tryit) csTryIt(tree,d);
  if(d.terms){ tree.appendChild(el('h3',null,'Key terms')); var dl=el('dl','cs-terms'); d.terms.forEach(function(t){ dl.appendChild(el('dt',null,t[0])); dl.appendChild(el('dd',null,t[1])); }); tree.appendChild(dl); }
  if(d.myths){ tree.appendChild(el('h3',null,'Myth or fact?')); d.myths.forEach(function(m){ var c=el('div','cs-myth'), a=el('p'), b=el('p');
    a.appendChild(el('strong',null,'Myth: ')); a.appendChild(document.createTextNode(m[0])); b.appendChild(el('strong',null,'Fact: ')); b.appendChild(document.createTextNode(m[1])); c.appendChild(a); c.appendChild(b); tree.appendChild(c); }); }
  if(d.mile){ tree.appendChild(el('h3',null,'Milestones of discovery')); var ol=el('ol','cs-time'); d.mile.forEach(function(m){ var li=el('li'); li.appendChild(el('b',null,m[0])); li.appendChild(document.createTextNode(m[1])); ol.appendChild(li); }); tree.appendChild(ol); }
  if(d.reflect){ tree.appendChild(el('h3',null,d.rh||'A Christian view')); d.reflect.forEach(function(t){ tree.appendChild(el('p','dmg',t)); }); }
  if(r.id==='cs_pci'){ var zb=el('button','jump','⚡ Zap the cortex'); zb.addEventListener('click',function(){ csZap(); }); tree.appendChild(zb); }
  if(CS_OVERS.indexOf(r.id)>=0){
    var same=CS_IDS.filter(function(id){ return R[id].lv===r.lv && id!==r.id; });
    var gs=[], gm={}; same.forEach(function(id){ var g=R[id].group.split(': ')[1]||''; if(!gm[g]){ gm[g]=[]; gs.push(g); } gm[g].push(id); });
    gs.forEach(function(g){ thChips(g.charAt(0).toUpperCase()+g.slice(1),gm[g]); });
    thChips('Explore more',d.rel||[]);
    var vs=CS_VERSE[r.id]; if(vs){ var q=el('div','verse',vs[0]); q.appendChild(el('small',null,vs[1])); tree.appendChild(q); }
  } else { var rel=(d.rel||[]).slice(); if(rel.indexOf(CS_OVER[r.lv])<0) rel.push(CS_OVER[r.lv]); thChips('Related parts',rel); }
}
function csTryIt(tree,d){
  tree.appendChild(el('h3',null,'Try it yourself'));
  if(d.tryit) tree.appendChild(el('p','dmg',d.tryit));
  if(d.demo==='spot'){
    tree.appendChild(el('p','dmg','Close your left eye and look steadily at the cross with your right eye. Slowly move closer to the screen or farther away. At about three to four times the gap between them, the dot vanishes: it has landed on your blind spot, where the optic nerve leaves the eye and there are no light receptors. Notice that you see no hole. The brain fills it in.'));
    var bs=el('div','cs-bs'); bs.setAttribute('aria-hidden','true'); bs.appendChild(el('span',null,'+')); bs.appendChild(el('span',null,'●')); tree.appendChild(bs);
  }
  if(d.demo==='kanizsa'){
    tree.appendChild(el('p','dmg','Look at the shape below. You see a bright triangle with sharp edges, yet no lines draw it. Higher visual areas propose the triangle and send it back to earlier ones; cells in area V2 respond to these imagined edges as if they were real.'));
    var P=[[100,24],[34,138],[166,138]], r=24, path='';
    P.forEach(function(v,i){ var a=P[(i+1)%3], b=P[(i+2)%3], a1=Math.atan2(a[1]-v[1],a[0]-v[0]), a2=Math.atan2(b[1]-v[1],b[0]-v[0]), dd=((a2-a1)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
      var x1=v[0]+r*Math.cos(a1), y1=v[1]+r*Math.sin(a1), x2=v[0]+r*Math.cos(a2), y2=v[1]+r*Math.sin(a2);
      path+='M'+v[0]+' '+v[1]+'L'+x1.toFixed(2)+' '+y1.toFixed(2)+'A'+r+' '+r+' 0 1 '+(dd>Math.PI?1:0)+' '+x2.toFixed(2)+' '+y2.toFixed(2)+'Z'; });
    var sv=document.createElementNS('http://www.w3.org/2000/svg','svg'); sv.setAttribute('viewBox','0 0 200 165'); sv.setAttribute('class','cs-kz'); sv.setAttribute('role','img'); sv.setAttribute('aria-label','Three black discs with wedges cut out, arranged so that an imaginary white triangle seems to lie on top of them');
    var pe=document.createElementNS('http://www.w3.org/2000/svg','path'); pe.setAttribute('d',path); pe.setAttribute('fill','currentColor'); sv.appendChild(pe); tree.appendChild(sv);
  }
  if(d.demo==='mask') csMaskDemo(tree);
}
function csMaskDemo(tree){
  var WORDS=['LIGHT','GRACE','FAITH','PEACE','HOUSE','RIVER','CLOUD','STONE','BREAD','MUSIC','HEART','PLANT','SHEEP','TRAIN','HONEY','FLAME'];
  tree.appendChild(el('p','dmg','Flash a word and see whether you notice it. It appears for a split second and is then covered by a mask, just as in the experiments. At the shortest times many people see nothing, yet often guess better than chance: the word was processed without reaching awareness. (Brief flashes of text.)'));
  var box=el('div','cs-fl'), scr=el('div','cs-fl-scr','+'), sp=el('div','cs-fl-row'), go=el('button','jump','⚡ Flash a word'), ch=el('div','cs-fl-row'), out=el('p','cs-fl-out'), tal=el('p','cs-fl-tal');
  scr.setAttribute('aria-hidden','true'); out.setAttribute('aria-live','polite');
  var ms=33, busy=false, res={}, SP=[17,33,67,150];
  SP.forEach(function(v){ var b=el('button','chip',v+' ms'); b.setAttribute('aria-pressed',v===ms?'true':'false'); b.addEventListener('click',function(){ ms=v; Array.prototype.forEach.call(sp.children,function(x,i){ x.setAttribute('aria-pressed',SP[i]===v?'true':'false'); }); }); sp.appendChild(b); });
  function tally(){ tal.textContent='Your results: '+SP.filter(function(v){ return res[v]; }).map(function(v){ return v+' ms: '+res[v].c+' of '+res[v].n+' right'; }).join(' · '); }
  function answer(w,pick){ busy=false; ch.innerHTML=''; scr.textContent='+'; var r=res[ms]||(res[ms]={n:0,c:0}); r.n++; if(pick===w) r.c++;
    out.textContent=pick===w?'Correct! The word was '+w+'.':(pick?'The word was '+w+'.':'The word was '+w+'. Next time try guessing: people are often right even when they saw nothing.'); tally(); }
  function ask(w){ if(!scr.isConnected){ busy=false; return; } scr.textContent='?';
    var opts=[w]; while(opts.length<4){ var o=WORDS[Math.floor(Math.random()*WORDS.length)]; if(opts.indexOf(o)<0) opts.push(o); } opts.sort(function(){ return Math.random()-0.5; });
    opts.concat(['']).forEach(function(o){ var b=el('button','chip',o||'I saw nothing'); b.addEventListener('click',function(){ answer(w,o); }); ch.appendChild(b); });
    out.textContent='Which word was it?'; var f=ch.querySelector('button'); if(f) f.focus(); }
  go.addEventListener('click',function(){ if(busy) return; busy=true; ch.innerHTML=''; out.textContent=''; var w=WORDS[Math.floor(Math.random()*WORDS.length)];
    setTimeout(function(){ if(!scr.isConnected){ busy=false; return; } scr.textContent=w; var t0=null;
      function step(ts){ if(t0===null) t0=ts; if(ts-t0>=ms-4){ scr.textContent='#&%@#'; setTimeout(function(){ ask(w); },300); } else requestAnimationFrame(step); }
      requestAnimationFrame(step); },700); });
  box.appendChild(sp); box.appendChild(scr); box.appendChild(go); box.appendChild(ch); box.appendChild(out); box.appendChild(tal); tree.appendChild(box);
}
$('#cvSt').addEventListener('click',function(){ csSetView('states'); });
$('#cvMo').addEventListener('click',function(){ csSetView('moment'); });
$('#cvNw').addEventListener('click',function(){ csSetView('networks'); });
$('#cvOr').addEventListener('click',function(){ csSetView('origin'); });
$('#cvMw').addEventListener('click',function(){ csSetView('mindw'); });
CS_ML_K.forEach(function(k,i){ $('#csL'+i).addEventListener('click',function(){ csSetMl(k); }); });
$('#csMlInfo').addEventListener('click',function(){ select(CS_ML[csMl][0]); });
$('#csPow').addEventListener('click',function(){ csSetOr('pow'); });
$('#csCon').addEventListener('click',function(){ csSetOr('con'); });
$('#csSelf').addEventListener('click',function(){ csSetOr('self'); });
$('#csOrInfo').addEventListener('click',function(){ select(CS_OR[csOr][0]); });
$('#csInfo').addEventListener('click',function(){ select(CS_ST[csState].id); });
$('#csZap').addEventListener('click',function(){ csZap(); });
$('#csPlay').addEventListener('click',function(){ if(csT>=600) csT=0; csPlaying=!csPlaying; csMoTxt=''; csSetPlayIcon(); csColDirty=true; kick(); });
$('#csSeen').addEventListener('click',function(){ csSetSeen(true); });
$('#csUnseen').addEventListener('click',function(){ csSetSeen(false); });
$('#csIn').addEventListener('click',function(){ if(!csIn) csSetIn(true); });
$('#csOut').addEventListener('click',function(){ if(csIn) csSetIn(false); });
(function(){ var c=$('#csMap');
  function near(e){ var r=c.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top, w=r.width, h=r.height, L=16, B=14, T=4, pw=w-L-6, ph=h-B-T, best=null, bd=1e9;
    CS_ST_ORDER.forEach(function(k){ var st=CS_ST[k], px=L+6+(pw-12)*st.x, py=T+ph-5-(ph-10)*st.y, d=Math.hypot(px-x,py-y); if(d<bd){ bd=d; best=k; } }); return bd<40?best:null; }
  c.addEventListener('pointerdown',function(e){ var k=near(e); if(k){ select(CS_ST[k].id); kick(); } });
  c.addEventListener('keydown',function(e){ var i=CS_ST_ORDER.indexOf(csState), n=CS_ST_ORDER.length, j={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:n-1}[e.key]; if(j==null) return; e.preventDefault(); e.stopPropagation(); select(CS_ST[CS_ST_ORDER[clamp(j,0,n-1)]].id); });
})();
(function(){ var c=$('#csWave'), drag=false;
  function at(e){ var r=c.getBoundingClientRect(); csPlaying=false; csSetPlayIcon(); csSetT((e.clientX-r.left-8)/Math.max(1,r.width-16)*600); }
  c.addEventListener('pointerdown',function(e){ drag=true; if(c.setPointerCapture) c.setPointerCapture(e.pointerId); at(e); });
  c.addEventListener('pointermove',function(e){ if(drag) at(e); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){ c.addEventListener(t,function(){ drag=false; }); });
  c.addEventListener('keydown',function(e){ var d={ArrowRight:10,ArrowUp:10,ArrowLeft:-10,ArrowDown:-10,PageUp:100,PageDown:-100}[e.key]; if(e.key==='Home') d=-csT; if(e.key==='End') d=600-csT; if(d==null) return; e.preventDefault(); e.stopPropagation(); csPlaying=false; csSetPlayIcon(); csSetT(csT+d); });
  if(window.matchMedia){ var mq=matchMedia('(prefers-color-scheme: dark)'), f=function(){ csWaveKey=''; csMoTxt=''; if(csBuilt && mode==='mind'){ csDrawMap(); csDrawWave(); } }; if(mq.addEventListener) mq.addEventListener('change',f); else if(mq.addListener) mq.addListener(f); }
})();

/* ------------------------------------------------------------ meninges layer switches */
var layerOn={dura:true,arachnoid:true,pia:true}, layerCollapsed=false, lyCard=$('#layers');
// the spinal fluid sits under the arachnoid, so it is shown and hidden with that layer
function layerOf(id){ return (id && R[id])?(R[id].kind==='cover'?id:(MEN_N[id]||(id==='sc_csf'?'arachnoid':null))):null; }
function setLayer(l,on){
  layerOn[l]=on;
  if(!on && layerOf(selected)===l) select(null);
  applyVisibility();
}
function updateLayerCard(){
  var show=(mode==='brain' && meningesOn) || (bodyView() && mode!=='senses') || (mode==='diseases' && menVisible()) || (mode==='spine' && sView==='cross');
  lyCard.hidden=!show; if(!show) return;
  $('#lyBody').hidden=layerCollapsed; $('#lyHead').setAttribute('aria-expanded',layerCollapsed?'false':'true');
  var sl=layerOf(selected), allOff=!layerOn.dura && !layerOn.arachnoid && !layerOn.pia;
  Array.prototype.forEach.call(lyCard.querySelectorAll('.ly-row'),function(row){
    var l=row.dataset.layer; row.querySelector('.ly-sw').setAttribute('aria-pressed',layerOn[l]?'true':'false');
    row.classList.toggle('off',!layerOn[l]); row.classList.toggle('sel',sl===l);
  });
  $('#lyPeel').textContent=allOff?'Start over':'Peel next layer';
}
Array.prototype.forEach.call(lyCard.querySelectorAll('.ly-row'),function(row){
  var l=row.dataset.layer;
  row.querySelector('.ly-sw').addEventListener('click',function(){ setLayer(l,!layerOn[l]); });
  row.querySelector('.ly-name').addEventListener('click',function(){
    if(!layerOn[l]) setLayer(l,true);
    select(mode==='spine'?'sc_'+l:(mode==='sections'?SECTION_OF['n_'+l]:(bodyView()?'n_'+l:l)));
  });
});
$('#lyHead').addEventListener('click',function(){ layerCollapsed=!layerCollapsed; updateLayerCard(); });
$('#lyAll').addEventListener('click',function(){ MEN_LAYERS.forEach(function(l){ layerOn[l]=true; }); applyVisibility(); });
$('#lyPeel').addEventListener('click',function(){
  var next=MEN_LAYERS.filter(function(l){ return layerOn[l]; })[0];
  if(next) setLayer(next,false); else { MEN_LAYERS.forEach(function(l){ layerOn[l]=true; }); applyVisibility(); }
});

/* ------------------------------------------------------------ slice view */
// Cuts the brain with one flat plane. Each solid part gets a filled face where it is cut
// (drawn with the stencil buffer), so the cut looks like a real brain slice:
// grey matter outside, white matter inside, and deep parts in their own colors.
var cutPickId=null, cutOn=false, cutAx='z', cutPos={z:0.5,x:0.5,y:0.4}, cutFlip=false, cutPlane=new THREE.Plane(new THREE.Vector3(0,0,-1),0);
var cutG=null, cutBox=null, cutParts=[], cutCaps=[], cutMats=[], cutAt={}, cutCollapsed=false, cutCard=$('#slicer');
var CUT_GREY='#9a8c96', CUT_WHITE='#efe7d8';
var CUT_INFO={
  z:{name:'Coronal slice',a:'Front',b:'Back',note:'Cuts from front to back, like slicing a loaf of bread. Slide to move the cut.'},
  x:{name:'Sagittal slice',a:'Left side',b:'Right side',note:'Cuts between left and right. In the middle you see the inner face of one half.'},
  y:{name:'Horizontal slice',a:'Top',b:'Bottom',note:'Cuts from the top down, like lifting off the layers of a cake.'}
};
var cutTM=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide})), cutRC=new THREE.Raycaster(), cutHits=[], cutDir=new THREE.Vector3(), cutP=new THREE.Vector3(), cutQ=new THREE.Quaternion(), cutZ=new THREE.Vector3(0,0,1), cutOne=new THREE.Vector3(1,1,1), cutCol=new THREE.Color(), cutWhite=new THREE.Color(1,1,1);
function cutStencilMat(side,op){
  return new THREE.MeshBasicMaterial({side:side,colorWrite:false,depthWrite:false,depthTest:false,stencilWrite:true,stencilFunc:THREE.AlwaysStencilFunc,stencilFail:op,stencilZFail:op,stencilZPass:op,clippingPlanes:[cutPlane]});
}
function cutBuild(){
  if(cutG) return;
  renderer.localClippingEnabled=true;
  cutG=new THREE.Group(); cutG.visible=false; scene.add(cutG);
  brain.updateMatrixWorld(true);
  var capGeo=new THREE.PlaneGeometry(8,8), order=20;
  function add(src,id,color,scale,side?){
    var m=src.matrixWorld.clone();
    if(scale!==1){
      if(!src.geometry.boundingBox) src.geometry.computeBoundingBox();
      var c=src.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(src.matrixWorld);
      m=new THREE.Matrix4().makeTranslation(c.x,c.y,c.z).multiply(new THREE.Matrix4().makeScale(scale,scale,scale)).multiply(new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z)).multiply(m);
    }
    [cutStencilMat(THREE.BackSide,THREE.IncrementWrapStencilOp),cutStencilMat(THREE.FrontSide,THREE.DecrementWrapStencilOp)].forEach(function(mat){
      var h=new THREE.Mesh(src.geometry,mat); h.matrixAutoUpdate=false; h.matrix.copy(m); h.renderOrder=order; h.userData.cutHelper=true; h.frustumCulled=false; cutG.add(h);
    });
    var cap=new THREE.Mesh(capGeo,new THREE.MeshBasicMaterial({color:color,side:THREE.DoubleSide,stencilWrite:true,stencilRef:0,stencilFunc:THREE.NotEqualStencilFunc,stencilFail:THREE.ReplaceStencilOp,stencilZFail:THREE.ReplaceStencilOp,stencilZPass:THREE.ReplaceStencilOp}));
    cap.matrixAutoUpdate=false; cap.renderOrder=order+1; cap.userData.cutHelper=true; cap.frustumCulled=false; cutG.add(cap); cutCaps.push(cap);
    cap.userData.base=new THREE.Color(color); cap.userData.region=(scale===1 && id)?id:null;
    order+=2;
    if(scale!==1) return;
    // world positions, to find which parts the plane passes through
    var pa=src.geometry.attributes.position, wp=new Float32Array(pa.count*3), v=new THREE.Vector3();
    for(var i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i).applyMatrix4(m); wp[i*3]=v.x; wp[i*3+1]=v.y; wp[i*3+2]=v.z; }
    cutParts.push({src:src,id:id,wp:wp,side:side||0,cut:false});
  }
  // the cerebrum and the cerebellum: a thin grey rim of cortex around white matter
  [[leftHemi,1],[rightHemi,-1]].forEach(function(h){ add(h[0],null,CUT_GREY,1,h[1]); add(h[0],null,CUT_WHITE,0.93); });
  R.cerebellum.meshes.forEach(function(m){ add(m,'cerebellum',CUT_GREY,1); add(m,'cerebellum',CUT_WHITE,0.82); });
  // the brainstem and the deep parts, in their own colors
  ['midbrain','pons','medulla'].forEach(function(id){ R[id].meshes.forEach(function(m){ add(m,id,R[id].color,1); }); });
  deepMeshes.forEach(function(m){ add(m,m.userData.region,R[m.userData.region].color,1); });
  cutBox=new THREE.Box3(); cutParts.forEach(function(p){ for(var i=0;i<p.wp.length;i+=3) cutBox.expandByPoint(cutP.set(p.wp[i],p.wp[i+1],p.wp[i+2])); });
  cutBox.expandByScalar(0.01);
  brain.traverse(function(o){ var mo=(o as any); if(mo.isMesh && mo.material && !Array.isArray(mo.material) && cutMats.indexOf(mo.material)<0) cutMats.push(mo.material); });
  cutMats.push(glowDark);
}
function cutUpdate(){
  if(!cutBox) return;
  var a=cutAx, lo=cutBox.min[a], hi=cutBox.max[a], v=hi-(hi-lo)*cutPos[a];
  cutPlane.normal.set(0,0,0); cutPlane.normal[a]=-1; cutPlane.constant=v;
  if(cutFlip) cutPlane.negate();
  cutPlane.coplanarPoint(cutP); cutQ.setFromUnitVectors(cutZ,cutPlane.normal);
  cutCaps.forEach(function(c){ c.matrix.compose(cutP,cutQ,cutOne); c.matrixWorldNeedsUpdate=true; });
  // which parts are cut, and where to put their names
  var best={};
  cutAt={};
  cutParts.forEach(function(p){
    var lo2=1e9, hi2=-1e9, sx=0, sy=0, sz=0, n=0, w=p.wp, nx=cutPlane.normal.x, ny=cutPlane.normal.y, nz=cutPlane.normal.z, k=cutPlane.constant;
    for(var i=0;i<w.length;i+=3){ var d=nx*w[i]+ny*w[i+1]+nz*w[i+2]+k; if(d<lo2) lo2=d; if(d>hi2) hi2=d; if(d>-0.03 && d<0.03){ sx+=w[i]; sy+=w[i+1]; sz+=w[i+2]; n++; } }
    p.cut=lo2<0 && hi2>0;
    if(p.cut && p.id && n && n>(best[p.id]||0)){ best[p.id]=n; cutAt[p.id]=cutPlane.projectPoint(new THREE.Vector3(sx/n,sy/n,sz/n),new THREE.Vector3()); }
  });
  kick(600);
}
function cutAim(){
  var az={z:Math.PI/2+0.35,x:0.35,y:Math.PI/2}[cutAx], el=cutAx==='y'?1.15:0.22;
  if(cutFlip){ if(cutAx==='y') el=-1.15; else az+=Math.PI; }
  tgt.az=cur.az+wrap(az-cur.az); tgt.el=el; tgt.zoom=1; CENTER_T.copy(BRAIN_C); setSpin(false);
}
function setCut(on,keep?){
  if(on && mode!=='brain') return;
  if(on===cutOn) return;
  cutBuild(); cutOn=on;
  // turning X-ray off here keeps a chosen deep part, which the slice can show; a pathway cannot be sliced, so it closes
  if(on){ if(xray){ xray=false; $('#bXray').setAttribute('aria-pressed','false'); } if(selected && R[selected].kind==='bpath') select(null); if(meningesOn) setMeninges(false); dismissHint(); }
  cutMats.forEach(function(m){ m.clippingPlanes=on?[cutPlane]:null; m.needsUpdate=true; });
  cutG.visible=on;
  $('#bSlice').setAttribute('aria-pressed',on?'true':'false');
  if(on){ cutUpdate(); if(selected && R[selected].kind==='deep') cutFocus(R[selected]); else cutAim(); }
  else if(!keep && selected && R[selected].kind==='deep') select(null);
  updateCutCard(); kick(1200);
}
function setCutAxis(a){ if(a===cutAx) return; cutAx=a; cutFlip=false; cutUpdate(); cutAim(); updateCutCard(); }
function updateCutCard(){
  var show=cutOn && mode==='brain'; cutCard.hidden=!show; if(!show) return;
  var inf=CUT_INFO[cutAx];
  $('#scName').textContent=inf.name; $('#scA').textContent=inf.a; $('#scB').textContent=inf.b; $('#scNote').textContent=inf.note;
  $('#scPos').value=String(cutPos[cutAx]);
  $('#scPos').setAttribute('aria-valuetext',inf.name+', '+Math.round(cutPos[cutAx]*100)+'% of the way from '+inf.a.toLowerCase()+' to '+inf.b.toLowerCase());
  $('#scBody').hidden=cutCollapsed; $('#scHead').setAttribute('aria-expanded',cutCollapsed?'false':'true');
  Array.prototype.forEach.call(cutCard.querySelectorAll('.sc-dir button'),function(b){ b.setAttribute('aria-pressed',b.dataset.ax===cutAx?'true':'false'); });
}
// the region of the cerebrum under a point inside one half, using the same map as the surface
function cutLobe(P,side){
  var dx=(side*P.x-0.34)/0.5, dy=(P.y-0.15)/0.62, dz=P.z/1.05;
  if(dy<0) dy/=0.72;
  var l=Math.hypot(dx,dy,dz)||1;
  return CORTEX_IDS[CIDX[classify(dz/l,dy/l,dx/l,side)]];
}
function cutInside(p,P){
  cutTM.geometry=p.src.geometry; cutTM.matrixWorld.copy(p.src.matrixWorld);
  cutDir.copy(cutPlane.normal).add(cutP.set(0.013,0.017,0.011)).normalize();
  cutRC.set(P,cutDir); cutHits.length=0; cutTM.raycast(cutRC,cutHits);
  return cutHits.length%2===1;
}
// a tap on the cut face: the part whose cut face is drawn there
function cutPickAt(near){
  cutPickId=null;
  var P=rc.ray.intersectPlane(cutPlane,new THREE.Vector3());
  if(!P) return null;
  if(near && near.distance<rc.ray.origin.distanceTo(P)-1e-3) return null;
  for(var i=cutParts.length-1;i>=0;i--){
    var p=cutParts[i]; if(!p.cut || !cutInside(p,P)) continue;
    cutPickId=p.side?cutLobe(P,p.side):p.id; return cutPickId;
  }
  return null;
}
// where a part's name goes while slicing: on its cut face, at its usual place, or hidden (false)
function cutLbl(r,a){
  if(cutAt[r.id] && r.kind!=='cortex') return cutAt[r.id];
  if(r.kind==='deep' || (r.kind==='vessel' && r.id!==selected)) return false;
  if(cutPlane.distanceToPoint(a.p)<0) return false;
  return null;
}
// picking a part while slicing: move the cut so it can be seen, then face the cut
function cutFocus(r){
  var a=anchors[r.id];
  if(r.kind==='deep' && !cutAt[r.id]){
    var bb=new THREE.Box3(); r.meshes.forEach(function(m){ bb.expandByObject(m); });
    var c=bb.getCenter(new THREE.Vector3())[cutAx], lo=cutBox.min[cutAx], hi=cutBox.max[cutAx];
    cutPos[cutAx]=clamp((hi-c)/(hi-lo),0.02,0.98); cutUpdate(); updateCutCard();
  } else if(r.kind!=='deep' && r.id!==cutPickId && !cutAt[r.id] && a && cutPlane.distanceToPoint(a.p)<0){ cutFlip=!cutFlip; cutUpdate(); }
  cutPickId=null;
  cutAim(); tgt.zoom=Math.min(tgt.zoom,r.zoom||0.9);
}
function cutFrame(){
  for(var i=0;i<cutCaps.length;i++){
    var c=cutCaps[i], id=c.userData.region, st=id?(R[id]._vs||'normal'):'normal';
    cutCol.copy(c.userData.base);
    if(st==='sel') cutCol.lerp(cutWhite,0.35); else if(st==='hov') cutCol.lerp(cutWhite,0.18); else if(st==='dim') cutCol.multiplyScalar(0.55);
    c.material.color.copy(cutCol);
  }
}
$('#bSlice').addEventListener('click',function(){ setCut(!cutOn); });
$('#scOff').addEventListener('click',function(){ setCut(false); });
$('#scFlip').addEventListener('click',function(){ cutFlip=!cutFlip; cutUpdate(); cutAim(); });
$('#scHead').addEventListener('click',function(){ cutCollapsed=!cutCollapsed; updateCutCard(); });
$('#scPos').addEventListener('input',function(){ cutPos[cutAx]=+this.value; cutUpdate(); updateCutCard(); });
Array.prototype.forEach.call(cutCard.querySelectorAll('.sc-dir button'),function(b){ b.addEventListener('click',function(){ setCutAxis(b.dataset.ax); }); });

/* ------------------------------------------------------------ faster tapping */
// three-mesh-bvh sorts each detailed shape's triangles into a search tree, so finding what was tapped
// checks a few dozen triangles instead of every one. The tree is built, the first time a shape is tested,
// on a copy that shares the shape's points, so the shape that is drawn is never changed.
(function(){
  var L=window.MeshBVHLib; if(!L || !L.MeshBVH || !L.acceleratedRaycast) return;
  var plain=THREE.Mesh.prototype.raycast, fast=L.acceleratedRaycast, MIN_TRIS=600;
  THREE.Mesh.prototype.raycast=function(ray,hits){
    var g=(this.geometry as any), u=g && g.userData;
    if(!u || u.noBVH || Array.isArray(this.material)){ plain.call(this,ray,hits); return; }
    if(!u.bvh){
      var pos=g.attributes && g.attributes.position, tris=pos?(g.index?g.index.count:pos.count)/3:0;
      if(tris<MIN_TRIS || pos.isInterleavedBufferAttribute){ u.noBVH=true; plain.call(this,ray,hits); return; }
      try{ var cp=new THREE.BufferGeometry(); cp.setAttribute('position',pos); if(g.index) cp.setIndex(g.index.clone());
        (cp as any).boundsTree=new L.MeshBVH(cp); u.bvh=cp; u.bvhPos=pos; }
      catch(e){ u.noBVH=true; plain.call(this,ray,hits); return; }
    }
    // if the shape was rebuilt with new points, test it the ordinary way
    if(g.attributes.position!==u.bvhPos){ plain.call(this,ray,hits); return; }
    var n=hits.length; this.geometry=u.bvh;
    try{ fast.call(this,ray,hits); } finally { this.geometry=g; }
    // report triangles by their number in the shape itself, as the ordinary test does
    for(var i=n;i<hits.length;i++){ var h=hits[i]; if(!h.face) continue; if(!g.index) h.faceIndex=Math.floor(h.face.a/3); else delete h.faceIndex; }
  };
})();

/* ------------------------------------------------------------ picking */
var rc=new THREE.Raycaster(), ndc=new THREE.Vector2();
function pickAt(cx,cy){
  var r=canvas.getBoundingClientRect();
  ndc.set(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1);
  rc.setFromCamera(ndc,camera);
  if(mode==='think') return thinkPickAt();
  if(mode==='hw') return hwPickAt();
  if(mode==='sleep') return slPickAt();
  if(mode==='mind') return csPickAt();
  var list=(mode==='senses'?(seView==='head'?sensePickHead:sensePickBody):mode==='spine'?(sView==='whole'?wholePick:crossPick):(bodyView()?nervePickables:pickables)).filter(function(m){ return m.visible; });
  var hits=rc.intersectObjects(list,false).filter(function(x){ return !(x.object.material && x.object.material.userData && x.object.material.userData.faded); });
  if(cutOn && mode==='brain'){ hits=hits.filter(function(x){ return cutPlane.distanceToPoint(x.point)>-0.002; }); var cf=cutPickAt(hits[0]); if(cf) return cf; }
  if(!hits.length) return null;
  var h=null;
  if(bpShown && mode==='brain') h=hits.filter(function(x){ return x.object.userData.bpath && x.object.userData.region===bpShown; })[0]||null; // drawn on top, so it wins the tap
  if(!h && (mode==='brain' || mode==='diseases') && xrayT>0.5) h=hits.filter(function(x){ return x.object.userData.deep; })[0];
  if(!h) h=hits.filter(function(x){ return !x.object.userData.deep; })[0];
  var thin=function(x){ var rg=x.object.userData.region; return MEN_N[rg] || rg==='sc_csf' || rg==='sc_sac' || (mode==='diseases' && MEN_LAYERS.indexOf(rg)>=0); };
  if(h && (bodyView()||mode==='spine'||mode==='diseases') && thin(h)){ var alt=hits.filter(function(x){ return !thin(x); })[0]; if(alt) h=alt; }
  if(!h) return null;
  var ud=h.object.userData;
  bpTapPt=(ud.bpath && ud.region===bpShown)?h.point.clone():null;
  return ud.cortex?CORTEX_IDS[ud.faceReg[h.faceIndex]]:ud.region;
}

function pick(cx,cy){
  var id=pickAt(cx,cy);
  if(!id && (bodyView()||mode==='spine'||mode==='senses'||mode==='think'||mode==='hw'||mode==='sleep'||mode==='mind')){
    var rads=[8,16];
    for(var ri=0;ri<2 && !id;ri++) for(var a=0;a<8 && !id;a++){ var an=a/8*Math.PI*2; id=pickAt(cx+Math.cos(an)*rads[ri],cy+Math.sin(an)*rads[ri]); }
  }
  if(id && mode==='sections') id=SECTION_OF[id]||null;
  return id;
}
var pointers=new Map(), down=null, pinch=0, pmid=null, lastHover=0;
function canvasXY(x,y){ var r=canvas.getBoundingClientRect(); return [x-r.left,y-r.top]; }
function twoFinger(){ var q=Array.from(pointers.values()); pinch=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y); pmid={x:(q[0].x+q[1].x)/2,y:(q[0].y+q[1].y)/2}; }
canvas.addEventListener('pointerdown',function(e){
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1){
    down={x:e.clientX,y:e.clientY,t:performance.now(),moved:false,pan:e.pointerType==='mouse' && (e.button===1 || e.button===2 || e.shiftKey)};
    canvas.style.cursor=down.pan?'move':'grabbing';
  }
  else { down=null; if(pointers.size===2) twoFinger(); }
  dismissHint(); tip.style.opacity=0;
});
canvas.addEventListener('pointermove',function(e){
  var p=pointers.get(e.pointerId);
  if(!p){ if(e.pointerType==='mouse') hover(e); return; }
  var dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY;
  if(pointers.size===1 && down){
    if(!down.moved && Math.hypot(e.clientX-down.x,e.clientY-down.y)>6) down.moved=true;
    if(down.moved){ if(down.pan) panBy(dx,dy); else { tgt.az+=dx*0.0075; tgt.el=clamp(tgt.el+dy*0.0075,-1.35,1.35); } }
  } else if(pointers.size===2 && pmid){
    // two fingers: pinch to zoom around the fingers, drag together to move
    var q=Array.from(pointers.values()), d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y), m={x:(q[0].x+q[1].x)/2,y:(q[0].y+q[1].y)/2};
    if(pinch>0 && d>0){ var c=canvasXY(m.x,m.y); zoomAt(pinch/d,c[0],c[1]); }
    panBy(m.x-pmid.x,m.y-pmid.y);
    pinch=d; pmid=m;
  }
});
function endPtr(e){
  if(!pointers.delete(e.pointerId)) return;
  if(pointers.size===2) twoFinger(); else { pinch=0; pmid=null; }
  if(pointers.size===0){
    canvas.style.cursor='grab';
    if(e.type==='pointerup' && down && !down.pan && !down.moved && performance.now()-down.t<700){
      var id=pick(e.clientX,e.clientY);
      if(id && id===selected && id===bpShown && bpTapPt && BP_DAMAGE[id]) bpTap(bpTapPt); else if(id) select(id); else if(selected) select(null);
    }
    down=null;
  } else if(pointers.size===1){ down={x:0,y:0,t:0,moved:true}; }
}
canvas.addEventListener('pointerup',endPtr);
canvas.addEventListener('pointercancel',endPtr);
canvas.addEventListener('lostpointercapture',endPtr);
canvas.addEventListener('pointerleave',function(e){ if(e.pointerType==='mouse'){ tip.style.opacity=0; setHover(null); } });
canvas.addEventListener('contextmenu',function(e){ e.preventDefault(); });
canvas.addEventListener('wheel',function(e){
  e.preventDefault(); dismissHint();
  var dy=e.deltaMode===1?e.deltaY*16:(e.deltaMode===2?e.deltaY*H:e.deltaY), c=canvasXY(e.clientX,e.clientY);
  zoomAt(Math.exp(clamp(dy,-200,200)*(e.ctrlKey?0.01:0.0012)),c[0],c[1]);   // ctrlKey: trackpad pinch
},{passive:false});
// Safari: stop the page itself from zooming; a Mac trackpad pinch zooms the model instead
var gScale=1;
['gesturestart','gesturechange','gestureend'].forEach(function(t){
  document.addEventListener(t,function(e: any){ // Safari GestureEvent
    e.preventDefault();
    if(e.target!==canvas || pointers.size>0 || !e.scale) return;
    if(t==='gesturestart') gScale=1;
    else if(t==='gesturechange'){ var c=canvasXY(e.clientX,e.clientY); zoomAt(gScale/e.scale,c[0],c[1]); gScale=e.scale; kick(); }
  },{passive:false});
});
$('#zIn').addEventListener('click',function(){ zoomAt(1/1.4); dismissHint(); });
$('#zOut').addEventListener('click',function(){ zoomAt(1.4); dismissHint(); });
// phones: swipe the panel's handle down to close it
(function(){
  var grab=$('#grab'), sy=null, dy=0;
  grab.addEventListener('pointerdown',function(e){ sy=e.clientY; dy=0; grab.setPointerCapture(e.pointerId); panel.style.transition='none'; });
  grab.addEventListener('pointermove',function(e){ if(sy==null) return; dy=Math.max(0,e.clientY-sy); panel.style.transform=dy?'translateY('+dy+'px)':''; });
  function end(){ if(sy==null) return; sy=null; panel.style.transition=''; panel.style.transform=''; if(dy>60) closeDetails(); }
  grab.addEventListener('pointerup',end); grab.addEventListener('pointercancel',end);
})();
// iOS can drop the 3D context in the background; redraw when the page comes back
canvas.addEventListener('webglcontextlost',function(e){ e.preventDefault(); });
canvas.addEventListener('webglcontextrestored',function(){ kick(2000); });
document.addEventListener('visibilitychange',function(){ if(!document.hidden){ last=0; kick(1500); } });
window.addEventListener('orientationchange',function(){ setTimeout(layout,250); });
canvas.addEventListener('dblclick',resetView);

function setHover(id){ if(id!==hovered){ hovered=id; applyColors(); } }
function hover(e){
  var now=performance.now(); if(now-lastHover<50) return; lastHover=now;
  var id=pick(e.clientX,e.clientY);
  setHover(id);
  canvas.style.cursor=id?'pointer':'grab';
  if(id){
    var r=app.getBoundingClientRect();
    tip.textContent=R[id].name;
    tip.style.transform='translate('+(e.clientX-r.left+14)+'px,'+(e.clientY-r.top+16)+'px)';
    tip.style.opacity=1;
  } else tip.style.opacity=0;
}

/* --------------------------------------------------------------- loop */
var tmpV=new THREE.Vector3(), tmpD=new THREE.Vector3(), last=0, lastRender=0, renderUntil=0, perfAcc=0, perfN=0;

/* --------------------------------------------------------------- glow: signals and active parts shine like light */
// Only glowing things (moving signals and lit-up nodes) are drawn into a small off-screen image, with solid
// surfaces blacked out so light does not shine through walls; that image is blurred and added over the picture.
var glowOn=!!THREE.UnrealBloomPass, glowRT=null, glowBloom=null, glowQuad=null, glowW=0, glowH=0, glowSlow=0;
var glowDark=new THREE.MeshBasicMaterial({color:0x000000}), glowHid=[], glowSwap=[], glowV=new THREE.Vector3();
function glowSetup(){
  var w=Math.max(2,Math.round(W*pixelRatio/2)), h=Math.max(2,Math.round(H*pixelRatio/2));
  if(glowRT && w===glowW && h===glowH) return; glowW=w; glowH=h;
  if(!glowRT){ glowRT=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});
    glowBloom=new THREE.UnrealBloomPass(new THREE.Vector2(w,h),0.85,0.45,0);
    glowQuad=new THREE.FullScreenQuad(new THREE.ShaderMaterial({uniforms:{tGlow:{value:null},amt:{value:1}},transparent:true,depthTest:false,depthWrite:false,
      blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
      vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      // soft limit: one glow shows clearly, but many overlapping glows level off instead of adding up to a white blob
      fragmentShader:'uniform sampler2D tGlow; uniform float amt; varying vec2 vUv; void main(){ vec3 c=texture2D(tGlow,vUv).rgb; c=amt*(vec3(1.0)-exp(-1.6*c)); gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b)),0.0,1.0)); }'})); }
  else { glowRT.setSize(w,h); glowBloom.setSize(w,h); }
}
function glowing(m){
  var mt=m.material; if(!mt || Array.isArray(mt) || !mt.emissive) return false;
  var e=mt.emissive, b=(e.r+e.g+e.b)*(mt.emissiveIntensity==null?1:mt.emissiveIntensity);
  if(mt.emissiveMap) return b>0.05;
  if(b<0.5) return false;
  var g=m.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); m.getWorldScale(glowV);
  return g.boundingSphere.radius*Math.max(glowV.x,glowV.y,glowV.z)<0.2;
}
function renderGlow(){
  var any=false; glowHid.length=0; glowSwap.length=0;
  try{ glowSetup();
  scene.traverseVisible(function(o){
    if(o.isMesh){ if(o.userData.cutHelper){ glowHid.push(o); return; } if(glowing(o)){ any=true; return; }
      if(o.material && !Array.isArray(o.material) && (!o.material.transparent || o.material.opacity>0.9) && o.material.depthWrite!==false){ glowSwap.push(o,o.material); o.material=glowDark; }
      else glowHid.push(o); }
    else if(o.isLine || o.isPoints || o.isSprite) glowHid.push(o);
  });
  if(any){
    glowHid.forEach(function(o){ o.visible=false; });
    var oc=renderer.getClearColor(new THREE.Color()), oa=renderer.getClearAlpha();
    renderer.setRenderTarget(glowRT); renderer.setClearColor(0x000000,0); renderer.clear(); renderer.render(scene,camera);
    glowBloom.render(renderer,null,glowRT,0,false);
    glowQuad.material.uniforms.tGlow.value=glowBloom.renderTargetsHorizontal[0].texture; glowQuad.material.uniforms.amt.value=slDark()?0.5:0.38;
    renderer.setRenderTarget(null); var ac=renderer.autoClear; renderer.autoClear=false; glowQuad.render(renderer); renderer.autoClear=ac;
    renderer.setClearColor(oc,oa);
  } } finally {
    // always put everything back, even if the glow could not be drawn
    for(var i=0;i<glowSwap.length;i+=2) glowSwap[i].material=glowSwap[i+1];
    if(any){ glowHid.forEach(function(o){ o.visible=true; }); try{ renderer.setRenderTarget(null); }catch(e){} }
  }
}
/* --------------------------------------------------------------- outline: a clear edge around the chosen part */
// Uses the shaders of three.js's OutlinePass. Only the chosen part is drawn into the mask (the full pass would also
// redraw the whole scene for depth, which is not needed because hidden and visible edges get the same color).
var olOn=!!THREE.OutlinePass, olPass=null, olMask=null, olW=0, olH=0, olList=[], olSlow=0, olCol=new THREE.Color(), olOldC=new THREE.Color(), olClip=false;
function olSetup(){
  var w=Math.max(2,Math.round(W*pixelRatio)), h=Math.max(2,Math.round(H*pixelRatio));
  if(olPass && w===olW && h===olH) return; olW=w; olH=h;
  if(olPass){ olPass.setSize(w,h); return; }
  olPass=new THREE.OutlinePass(new THREE.Vector2(w,h),scene,camera);
  olPass.edgeStrength=3; olPass.edgeThickness=1; olPass.edgeGlow=0;
  // draw the edge over the picture (light or dark) instead of adding light, which vanishes on a pale background
  var ov=olPass.overlayMaterial; ov.blending=THREE.CustomBlending; ov.blendEquation=THREE.AddEquation; ov.blendSrc=THREE.OneFactor; ov.blendDst=THREE.OneMinusSrcAlphaFactor;
  olMask=new THREE.ShaderMaterial({side:THREE.DoubleSide,
    vertexShader:'#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\n#include <clipping_planes_vertex>\n}',
    fragmentShader:'#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\ngl_FragColor=vec4(0.0,0.0,1.0,1.0);\n}'});
  (olMask as any).clipping=true;
}
function olShown(o){ for(var x=o; x; x=x.parent){ if(!x.visible) return false; } return true; }
function olMeshes(){
  olList.length=0;
  var r=selected && R[selected]; if(!r || r.kind==='cortex' || r.kind==='bpath' || r.kind==='cnerve') return olList; // a pathway's own glow is its highlight
  var ids=(r.kind==='section' && SECTION_MEMBERS[r.id])?SECTION_MEMBERS[r.id]:[r.id];
  ids.forEach(function(id){ var q=R[id]; if(q && q.meshes) q.meshes.forEach(function(m){ var mm=(m as any); if(mm.isMesh && !Array.isArray(mm.material) && olShown(mm)) olList.push(mm); }); });
  return olList;
}
function renderOutline(){
  if(!olMeshes().length) return;
  olSetup();
  var p=olPass, q=p.fsQuad, oa=renderer.getClearAlpha(), ac=renderer.autoClear; renderer.getClearColor(olOldC);
  renderer.autoClear=false;
  try{
    // 1. the chosen part's shape, as a mask
    var clip=cutOn && mode==='brain';
    if(clip!==olClip){ olClip=clip; olMask.clippingPlanes=clip?[cutPlane]:null; olMask.needsUpdate=true; }
    renderer.setRenderTarget(p.renderTargetMaskBuffer); renderer.setClearColor(0xffffff,1); renderer.clear();
    for(var i=0;i<olList.length;i++){ var m=olList[i], mt=m.material; m.material=olMask; try{ renderer.render(m,camera); } finally { m.material=mt; } }
    // 2. half size, 3. find the edges, 4. soften them, 5. draw them over the picture
    q.material=p.materialCopy; p.copyUniforms.tDiffuse.value=p.renderTargetMaskBuffer.texture;
    renderer.setRenderTarget(p.renderTargetMaskDownSampleBuffer); renderer.clear(); q.render(renderer);
    olCol.set(slDark()?'#ffffff':'#1e3a8a');
    var ed=p.edgeDetectionMaterial; q.material=ed; ed.uniforms.maskTexture.value=p.renderTargetMaskDownSampleBuffer.texture;
    ed.uniforms.texSize.value.set(p.renderTargetMaskDownSampleBuffer.width,p.renderTargetMaskDownSampleBuffer.height);
    ed.uniforms.visibleEdgeColor.value=olCol; ed.uniforms.hiddenEdgeColor.value=olCol;
    renderer.setRenderTarget(p.renderTargetEdgeBuffer1); renderer.clear(); q.render(renderer);
    var b1=p.separableBlurMaterial1; q.material=b1; b1.uniforms.kernelRadius.value=p.edgeThickness;
    b1.uniforms.colorTexture.value=p.renderTargetEdgeBuffer1.texture; b1.uniforms.direction.value=THREE.OutlinePass.BlurDirectionX;
    renderer.setRenderTarget(p.renderTargetBlurBuffer1); renderer.clear(); q.render(renderer);
    b1.uniforms.colorTexture.value=p.renderTargetBlurBuffer1.texture; b1.uniforms.direction.value=THREE.OutlinePass.BlurDirectionY;
    renderer.setRenderTarget(p.renderTargetEdgeBuffer1); renderer.clear(); q.render(renderer);
    var ov=p.overlayMaterial; q.material=ov; ov.uniforms.maskTexture.value=p.renderTargetMaskBuffer.texture;
    ov.uniforms.edgeTexture1.value=p.renderTargetEdgeBuffer1.texture; ov.uniforms.edgeTexture2.value=p.renderTargetEdgeBuffer1.texture;
    ov.uniforms.edgeStrength.value=p.edgeStrength; ov.uniforms.edgeGlow.value=0; ov.uniforms.usePatternTexture.value=false;
    renderer.setRenderTarget(null); q.render(renderer);
  } finally {
    renderer.setClearColor(olOldC,oa); renderer.autoClear=ac; try{ renderer.setRenderTarget(null); }catch(e){}
  }
}
function kick(ms?){ renderUntil=Math.max(renderUntil,performance.now()+(ms||900)); }
['pointerdown','pointermove','pointerup','wheel','keydown','click','input','change','touchstart'].forEach(function(t){ window.addEventListener(t,function(){ kick(); },{passive:true,capture:true}); });
var PRIORITY=['prefrontal','parietal','occipital','temporal','cerebellum','motor','sensory','premotor','pons','medulla','midbrain','broca','wernicke','auditory','thalamus','hippocampus','amygdala','basal','snigra','callosum','hypothalamus','cingulate','insula','pituitary','lat_vent','fourth_vent','third_vent','aqueduct','choroid','dura','arachnoid','pia','mca','aca','veins','carotid','vertebral','willis','pca','cn_olf','cn_opt','cn_ocul','cn_troch','cn_trig','cn_abd','cn_fac','cn_vest','cn_glos','cn_vag','cn_acc','cn_hypo'];
function lblX(el,x,y){ var hw=(el._w||(el._w=el.offsetWidth||0))/2+4; if(hw>4 && W>hw*2 && x>=0 && x<=W){ x=clamp(x,hw,W-hw); if(y<toolsB+14 && x+hw>toolsL && toolsL-hw>=hw) x=toolsL-hw; } return x; }
function setLbl(el,on,x?,y?){
  if(on) x=lblX(el,x,y);
  if(on && (el._x==null || Math.abs(el._x-x)>0.4 || Math.abs(el._y-y)>0.4)){ el._x=x; el._y=y; el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)'; }
  if(el._on!==on){ el._on=on; el.classList.toggle('on',on); if(el.tagName==='BUTTON') el.tabIndex=on?0:-1; }
}
function updateLevelLabels(taken){
  if(!lvlEls.length) return;
  var on=(mode==='spine' && sView==='whole' && showLabels);
  lvlEls.forEach(function(e){ if(!on){ setLbl(e.el,false); return; } tmpV.copy(e.p).project(camera); if(tmpV.z>1){ setLbl(e.el,false); return; }
    var y=(-tmpV.y*0.5+0.5)*H, w=(e.el._w||(e.el._w=e.el.offsetWidth)||30)+6, x=lblX(e.el,(tmpV.x*0.5+0.5)*W,y);
    if(taken.some(function(t){ return Math.abs(x-t.x)<(w+t.w)/2 && Math.abs(y-t.y)<22; })){ setLbl(e.el,false); return; }
    setLbl(e.el,true,x,y); });
}
var labTop=0, labBot=1e9, toolsL=1e9, toolsB=-1, toolsEl=$('#tools'), zoomEl=$('#zoom');
function updateLabels(){
  // the buttons can wrap into two columns on small phones, so measure each one
  // the buttons can wrap into several columns or a row on small phones, so measure each one
  toolsL=1e9; toolsB=-1; var ar=app.getBoundingClientRect(), blocks=[];
  [toolsEl,zoomEl].forEach(function(box){ for(var ti=0;ti<box.children.length;ti++){ var tr=box.children[ti].getBoundingClientRect(); if(!tr.width) continue;
    if(box===toolsEl){ toolsL=Math.min(toolsL,tr.left-ar.left); toolsB=Math.max(toolsB,tr.bottom-ar.top); }
    for(var ty=tr.top+12;ty<tr.bottom;ty+=24) blocks.push({x:(tr.left+tr.right)/2-ar.left,y:ty-ar.top,w:tr.width}); } });
  if(!cutCard.hidden){ var cr=cutCard.getBoundingClientRect(); if(cr.width) for(var cy=cr.top+12;cy<cr.bottom+12;cy+=24) blocks.push({x:(cr.left+cr.right)/2-ar.left,y:cy-ar.top,w:cr.width}); }
  labTop=topUI-4; labBot=(!sideLayout() && panel.classList.contains('open'))?panel.getBoundingClientRect().top-ar.top:1e9; // the panel's real top edge (it sits above a bottom bar in some views)
  var items={};
  REGIONS.forEach(function(r){
    if(mode==='diseases'){
      if(!D || (r.mode||'brain')!==(dView==='brain'?'brain':'nerves') || (r.kind==='vessel' && r.id!==selected) || (r.kind==='deep' && xrayT<0.6) || !dLabelOK(r.id)){ setLbl(labelEls[r.id],false); return; }
    } else if((r.mode||'brain')!==mode || (mode==='spine' && (r.sv!==sView || (r.kind==='tract' && !tractVisible(r.id)))) || (mode==='senses' && !seLabelOK(r.id)) || (mode==='think' && !thLabelOK(r.id)) || (mode==='hw' && !hwLabelOK(r.id)) || (mode==='sleep' && !slLabelOK(r.id)) || (mode==='mind' && !csLabelOK(r.id))){ setLbl(labelEls[r.id],false); return; }
    var a=anchors[r.id], show=showLabels && !!a;
    if(show && mode!=='diseases'){
      if(r.kind==='cortex') show=xrayT<0.5 || r.id===selected;
      else if(r.kind==='deep') show=xrayT>0.6 || (cutOn && mode==='brain' && !!cutAt[r.id]);
      else if(r.kind==='bpath') show=r.id===selected;
      else if(r.kind==='cnerve') show=false;
      else if(r.kind==='vessel') show=vesselsOn && !fluidShown;
      else if(r.kind==='cover') show=menVisible() && layerOn[r.id];
    }
    if(show && layerOf(r.id) && !layerOn[layerOf(r.id)]) show=false;
    // while a pathway is shown, name only the pathway and the parts it passes through
    if(bpShown && mode==='brain') show=showLabels && !!a && (r.id===bpShown || R[bpShown].rel.indexOf(r.id)>=0);
    // while a cranial nerve is shown, name it and the part of the brainstem it leaves from (or all twelve)
    if(cnShown && mode==='brain') show=showLabels && !!a && (cnShown==='cn_all'?(r.kind==='cnerve' && r.id!=='cn_all'):(r.id===cnShown || ['midbrain','pons','medulla'].indexOf(r.id)>=0));
    var cp=(show && cutOn && mode==='brain')?cutLbl(r,a):null;
    if(cp===false) show=false;
    if(show && cp){ tmpV.copy(cp); }
    else if(show){
      tmpV.copy(a.p);
      if(a.n){
        tmpD.copy(camera.position).sub(a.p).normalize();
        if(a.n.dot(tmpD)<0.14) show=false; else tmpV.addScaledVector(a.n,0.03);
      }
    }
    if(show){
      tmpV.project(camera);
      if(tmpV.z>1) show=false;
      else { var off=LABEL_OFFSET[r.id]||[0,0]; items[r.id]={x:(tmpV.x*0.5+0.5)*W+off[0], y:(-tmpV.y*0.5+0.5)*H+off[1]}; if(items[r.id].y<labTop || items[r.id].y>labBot){ delete items[r.id]; show=false; } }
    }
    if(!show) setLbl(labelEls[r.id],false);
  });
  var pri=mode==='diseases'?dPri:mode==='senses'?PRIORITY_SE:mode==='think'?PRIORITY_TH:mode==='hw'?PRIORITY_HW:mode==='sleep'?PRIORITY_SL:mode==='mind'?PRIORITY_CS:mode==='spine'?PRIORITY_SP:mode==='nerves'?PRIORITY_N:(mode==='sections'?PRIORITY_S:PRIORITY), order=selected?[selected].concat(pri):pri, taken=blocks;
  order.forEach(function(id){
    var it=items[id]; if(!it || it.done) return; it.done=true;
    var el=labelEls[id], w=(el._w||80)+6, hit=false; it.x=lblX(el,it.x,it.y);
    for(var i=0;i<taken.length;i++){
      var t=taken[i];
      if(Math.abs(it.x-t.x)<(w+t.w)/2 && Math.abs(it.y-t.y)<26){ hit=true; break; }
    }
    if(hit && id!==selected){ setLbl(el,false); return; }
    taken.push({x:it.x,y:it.y,w:w});
    setLbl(el,true,it.x,it.y);
  });
  updateLevelLabels(taken); updateStations(taken); updateThinkStations(taken); updateHWStations(taken); updateSleepStations(taken); updateMindStations(taken);
}


function frame(now){
  var dt=Math.min(0.05,(now-(last||now))/1000); last=now;
  if(autoSpin && pointers.size===0) tgt.az+=dt*0.35;
  var k=1-Math.exp(-dt*9);
  cur.az+=(tgt.az-cur.az)*k; cur.el+=(tgt.el-cur.el)*k; cur.zoom+=(tgt.zoom-cur.zoom)*k;
  cur.ox+=(tgt.ox-cur.ox)*k; cur.oy+=(tgt.oy-cur.oy)*k; cur.pm+=(tgt.pm-cur.pm)*k;
  xrayT+=((xray?1:0)-xrayT)*(1-Math.exp(-dt*7));
  cortexMat.opacity=1-(mode==='diseases'?0.5:(mode==='senses'?0.72:(mode==='think'?0.8:(mode==='sleep'?(slv==='cycle'?0.42:0.82):(mode==='mind'?(csv==='states'?0.42:(csv==='moment'?0.55:(csv==='origin'?0.6:(csv==='mindw'?0.6:0.82)))):0.86)))))*xrayT; stemMats.forEach(function(sm){ sm.opacity=1-0.55*xrayT; sm.depthWrite=xrayT<0.05; }); cortexMat.depthWrite=xrayT<0.05;
  var vis=xrayT>0.02 && !(cnShown && mode==='brain'); // a cranial nerve view shows the brainstem without the deep parts in front of it
  // the fluid spaces are shown only in Brain mode (Diseases has its own simpler ones, which swell with the disease)
  for(var i=0;i<deepMeshes.length;i++){ var dm=deepMeshes[i].material; deepMeshes[i].visible=vis && (mode==='brain' || !deepMeshes[i].userData.fluid); dm.opacity=xrayT*((mode==='senses'||mode==='think'||mode==='sleep'||mode==='mind') && dm.userData.seOp!=null?dm.userData.seOp:1);
    // while the choroid plexus is chosen, the ventricles around it turn see-through, so its tufts show inside them
    if(deepMeshes[i].userData.fluid && deepMeshes[i].userData.region!=='choroid'){ var see=fluidShown && selected==='choroid'; if(see) dm.opacity*=0.3; dm.depthWrite=!see; } }
  if(cutOn) cutFrame();
  var csfMoving=csfFlow.update(dt);
  if(bpShown){ for(var bi=0;bi<bpTex.length;bi++) bpTex[bi].offset.x-=dt*0.7; }
  if(mode==='spine' && signalsOn){ for(var pi=0;pi<pathTubes.length;pi++){ var pm=pathTubes[pi]; if(pm.visible && pm.userData.tex) pm.userData.tex.offset.x-=dt*0.8; } }
  if(mode==='diseases' && D) dFrame(dt);
  if(mode==='think') thFrame(dt);
  if(mode==='hw') hwFrame(dt);
  if(mode==='sleep') slFrame(dt);
  if(mode==='mind') csFrame(dt);
  if(vesselsOn && mode==='brain'){
    hbT+=dt; var hb=heartbeat(hbT);
    for(var vi=0;vi<vesselMeshes.length;vi++){
      var vm=vesselMeshes[vi], ud=vm.userData, st=R[ud.region]._vs||'normal', kk=0;
      if(flowOn){ kk=ud.vein?0.55+0.15*hb:0.35+0.75*hb; ud.tex.offset.x-=dt*(ud.vein?0.35:0.35+1.3*hb); }
      if(st==='dim') kk*=0.3; else if(st==='sel') kk+=0.35; else if(st==='hov') kk+=0.2;
      vm.material.emissive.copy(ud.glow).multiplyScalar(kk);
    }
  }
  if(bodyView()){
    for(var ni=0;ni<nerveTubes.length;ni++){
      var nm=nerveTubes[ni], nu=nm.userData, nk=0;
      if(mode==='senses'){ nk=0; }
      else if(mode==='diseases'){ var rate=(nu.dRate==null)?1:nu.dRate; if(signalsOn && rate>0.02){ nk=Math.min(1.8,0.8*rate); nu.tex.offset.x-=dt*0.8*rate*(nu.dDir||1)*(nu.dJit?(0.5+0.5*Math.sin(tT*2.2+(nu.ph||0))):1); } }
      else if(mode==='sections'){
        var sk=(nu.sk==null)?0.7:nu.sk;
        if(signalsOn && sk>0){ nk=0.8*sk; nu.tex.offset.x-=dt*0.8*(nu.dir||1); }
        else if(!signalsOn && nu.inSel) nk=0.3;
      } else {
        var ns=R[nu.region]._vs||'normal';
        if(signalsOn){ nk=0.8; nu.tex.offset.x-=dt*0.8; }
        if(ns==='dim') nk*=0.3; else if(ns==='sel') nk+=0.35; else if(ns==='hov') nk+=0.2;
      }
      nm.material.emissive.copy(NGLOW).multiplyScalar(nk);
    }
  }
  if(mode==='senses' && signalsOn){ for(var si=0;si<sensePaths.length;si++){ var sm=sensePaths[si]; if(sm.visible && sm.parent.visible) sm.userData.tex.offset.x-=dt*0.8; } }
  cur.fit+=(tgt.fit-cur.fit)*k; CENTER.lerp(CENTER_T,k);
  var dist=cur.fit*cur.zoom*cur.pm, ce=Math.cos(cur.el);
  camera.position.set(CENTER.x+dist*ce*Math.cos(cur.az),CENTER.y+dist*Math.sin(cur.el),CENTER.z+dist*ce*Math.sin(cur.az));
  camera.lookAt(CENTER);
  camera.setViewOffset(W,H,cur.ox,cur.oy,W,H);
  var moving=Math.abs(tgt.az-cur.az)+Math.abs(tgt.el-cur.el)+Math.abs(tgt.zoom-cur.zoom)+Math.abs(tgt.pm-cur.pm)+Math.abs(tgt.fit-cur.fit)*0.2
    +(Math.abs(tgt.ox-cur.ox)+Math.abs(tgt.oy-cur.oy))*0.002+CENTER.distanceTo(CENTER_T)+Math.abs((xray?1:0)-xrayT)>0.0015;
  var busy=moving || autoSpin || pointers.size>0 || now<renderUntil || (mode==='diseases' && (dPlaying || dSnap!==null));
  var anim=(mode==='brain' && vesselsOn && flowOn) || !!bpShown || csfMoving || (bodyView() && signalsOn) || ((mode==='senses'||mode==='think'||mode==='hw') && signalsOn) || (mode==='sleep' && (slv==='cycle'?(slPlaying || slMoving || signalsOn):signalsOn)) || (mode==='mind' && (csBusy() || signalsOn)) || (mode==='spine' && signalsOn && sView==='cross' && (showAllPaths || (selected && R[selected].kind==='path'))) ||
    (mode==='diseases' && D && ((D.dopamine && dView==='brain') || (D.tremor && dView==='body' && stageT>1.4) || ((D.wave||D.vessels||D.meninges) && dView==='brain' && stageT>1.3 && stageT<3.7)));
  if(busy || (anim && now-lastRender>=32)){
    if(busy && lastRender){ perfAcc+=now-lastRender; perfN++; if(perfN>=90){ var avg=perfAcc/perfN; perfAcc=0; perfN=0; if(avg>30 && pixelRatio>1){ pixelRatio=Math.max(1,pixelRatio-0.25); renderer.setPixelRatio(pixelRatio); renderer.setSize(W,H,false); } } }
    else { perfAcc=0; perfN=0; }
    lastRender=now;
    renderer.render(scene,camera);
    if(glowOn && signalsOn){ var gt=performance.now(); try{ renderGlow(); }catch(e){ glowOn=false; } if(performance.now()-gt>14){ if(++glowSlow>60) glowOn=false; } else if(glowSlow>0) glowSlow--; }
    if(olOn && selected){ var ot=performance.now(); try{ renderOutline(); }catch(e){ olOn=false; } if(performance.now()-ot>12){ if(++olSlow>60) olOn=false; } else if(olSlow>0) olSlow--; }
    updateLabels();
  }
  requestAnimationFrame(frame);
}

layout();
cur.ox=tgt.ox; cur.oy=tgt.oy;
setVessels(true); setFlow(flowOn); setSignals(signalsOn); applyModeChips();
refreshUI();
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ measureLabels(); layout(); });
requestAnimationFrame(frame);
})();
