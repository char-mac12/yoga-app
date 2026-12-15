/* Yoga flow practice: built-in content. Positions, body areas, categories, starter flows and starter routines.
   Loaded before app.js; app.js reads window.YOGA_DATA. Users' own edits are stored separately as overrides by id. */
(()=>{
'use strict';
const POS=['Seated','Tabletop','Downward dog','Standing','Forward fold','Kneeling',"Child's pose",'Lying on back','Lying on front','Plank','Cross-legged'];
const AREAS=['Neck','Shoulders','Arms','Wrists','Hands','Chest','Upper back','Spine','Core','Hips','Glutes','Legs','Hamstrings','Calves','Ankles','Feet','Full body'];
const CATS=['Warm-up','Sun salutation','Standing','Floor','Balance','Strength','Stretch','Cool-down','Pose','Breath'];

const mv=(name,text,secs,sides)=>({name,text,secs,sides:!!sides});
const F=(id,name,description,kind,start,end,category,areas,tags,moves)=>({id,name,description,kind,start,end,category,areas,tags,moves,builtin:true});
const BF=[
F('b-open','Floor to standing opening flow','A gentle full-body wake-up. Starts sitting on the floor and finishes standing tall.','standalone','Seated','Standing','Warm-up',['Neck','Shoulders','Wrists','Spine','Hips','Hamstrings','Full body'],['morning','gentle','warm-up'],[
mv('Seated shoulder shrugs with breathing','Sit tall. Breathe in and lift both shoulders toward your ears, breathe out and let them drop. Move with your breath.',30),
mv('Shoulder rolls','Roll your shoulders forwards in big slow circles, then reverse and roll them backwards.',40),
mv('Seated side bends','Place one hand on the floor beside you and reach the other arm up and over. Breathe into the long side, then change sides and keep alternating.',60),
mv('Wrist circles','Extend your arms and make loose fists. Circle your wrists one way, then the other.',30),
mv('Move into tabletop','Come onto hands and knees with wrists under shoulders and knees under hips.',15),
mv('Tabletop hip and torso circles','Draw slow circles with your hips and torso, as if stirring a pot. Go one way, then the other.',45),
mv('Cat cow','Breathe in, drop your belly and lift your chest. Breathe out, round your spine and tuck your chin. Flow with the breath.',50),
mv('Push into downward dog','Tuck your toes, press into your hands and lift your hips up and back.',20),
mv('Pedal the heels','Bend one knee and then the other, letting your heels sink and your ankles move.',40),
mv('Walk hands towards feet','Bend your knees as much as you need and walk your hands back to your feet. Let your head hang heavy.',20),
mv('Roll up to standing','Slowly stack your spine one vertebra at a time and let your head come up last.',25)]),
F('b-sun-a','Sun salutation A','A classic linking flow that warms the whole body.','standalone','Standing','Standing','Sun salutation',['Full body','Shoulders','Core','Hamstrings'],['flow','strength'],[
mv('Mountain pose','Stand with feet together or hip width. Ground through your feet and lengthen your spine.',20),
mv('Upward salute','Breathe in and sweep your arms overhead, palms facing.',15),
mv('Forward fold','Breathe out and fold forward with soft knees.',20),
mv('Halfway lift','Breathe in, lengthen your spine and look slightly forward with hands on shins.',10),
mv('Plank to low push-up','Step or hop back to plank. Lower halfway down, knees down if you need to.',15),
mv('Cobra or upward dog','Slide forward, lift your chest and keep your shoulders away from your ears.',15),
mv('Downward dog','Press back and lift your hips. Take five slow breaths.',35),
mv('Step forward and fold','Walk or step your feet to your hands and fold.',15),
mv('Rise to upward salute','Breathe in and rise with a long spine, arms overhead.',15),
mv('Mountain pose','Lower your arms and stand tall.',15)]),
F('b-neck','Seated neck and shoulder release','A quiet reset for desk-tight necks and shoulders.','standalone','Seated','Seated','Stretch',['Neck','Shoulders','Upper back'],['desk','gentle'],[
mv('Ear to shoulder','Let one ear drop toward the same shoulder. Keep the other shoulder heavy.',30,true),
mv('Chin to chest','Lower your chin and let the back of your neck lengthen.',25),
mv('Cactus arms','Bend your elbows at shoulder height, open your chest, then hug your arms across your body.',40),
mv('Seated twist','Turn gently to one side, with one hand behind you and one on the opposite knee.',30,true)]),
F('b-warrior','Warrior flow','Strong standing shapes that build heat in the legs and hips.','standalone','Standing','Standing','Standing',['Legs','Hips','Core','Shoulders'],['strength','standing'],[
mv('Warrior II','Step your feet wide and bend your front knee over your ankle. Arms reach long.',30,true),
mv('Reverse warrior','Slide your back hand down your leg and sweep the front arm overhead.',20,true),
mv('Extended side angle','Rest your forearm on your thigh and stretch the top arm over your ear.',25,true),
mv('Triangle','Straighten your front leg, reach forward and tilt over it, then open your chest.',25,true)]),
F('b-supine','Lying wind-down','Slow floor shapes to finish a session.','standalone','Lying on back','Lying on back','Cool-down',['Hips','Spine','Glutes','Full body'],['evening','relax'],[
mv('Knees to chest','Hug both knees in and rock gently from side to side.',40),
mv('Supine twist','Drop both knees to one side and look the other way. Breathe slowly.',40,true),
mv('Happy baby','Hold the outsides of your feet and let your knees open wide.',40),
mv('Rest','Let your arms and legs fall open. Close your eyes and breathe naturally.',180)]),
F('b-t-tab-dog','Tabletop to downward dog','Tuck the toes and lift the hips up and back.','transition','Tabletop','Downward dog','Floor',['Full body'],['transition'],[mv('Lift to downward dog','Tuck your toes, press into your hands and send your hips up and back.',15)]),
F('b-t-dog-stand','Downward dog to standing','Walk forward and roll up.','transition','Downward dog','Standing','Standing',['Hamstrings','Spine'],['transition'],[mv('Walk forward and roll up','Walk your hands to your feet with bent knees, then roll up slowly to standing.',30)]),
F('b-t-stand-tab','Standing to tabletop','Fold forward, walk your hands out and lower to your knees.','transition','Standing','Tabletop','Floor',['Hamstrings','Core'],['transition'],[mv('Fold and lower','Fold forward, walk your hands out and lower your knees to the floor.',25)]),
F('b-t-stand-seat','Standing to seated','Lower to sit on the floor.','transition','Standing','Seated','Floor',['Legs','Core'],['transition'],[mv('Lower to the floor','Fold forward and place your hands down. Bend your knees and lower your hips to sit.',20)]),
F('b-t-seat-back','Seated to lying down','Roll down onto your back.','transition','Seated','Lying on back','Floor',['Spine','Core'],['transition'],[mv('Roll down','Hug your knees, then roll down slowly one vertebra at a time.',20)]),
F('b-t-back-seat','Lying to seated','Roll up to sit.','transition','Lying on back','Seated','Floor',['Core'],['transition'],[mv('Roll up','Roll to one side and press up, or sweep your arms and roll up to sit.',15)]),
F('b-p-child',"Child's pose",'A resting forward fold.','standalone',"Child's pose","Child's pose",'Pose',['Spine','Hips','Upper back'],['rest'],[mv("Child's pose",'Sit back toward your heels, reach your arms forward and rest your forehead down.',45)]),
F('b-p-dog','Downward dog','Inverted V that stretches the back body.','standalone','Downward dog','Downward dog','Pose',['Hamstrings','Calves','Shoulders','Full body'],['classic'],[mv('Downward dog','Press the floor away and lift your hips. Pedal your heels if you like.',45)]),
F('b-p-mtn','Mountain pose','Standing posture practice.','standalone','Standing','Standing','Pose',['Full body'],['basic'],[mv('Mountain pose','Feet grounded, spine long, shoulders relaxed. Breathe slowly.',30)]),
F('b-savasana','Savasana','Final rest. Add it to the end of any routine and change the time to suit you.','standalone','Lying on back','Lying on back','Cool-down',['Full body'],['rest','evening','relax'],[
mv('Settle in','Lie on your back with your legs long and your arms a little away from your sides, palms up. Use a blanket or bolster if it helps.',30),
mv('Release the body','Let your jaw, shoulders, belly and legs get heavy. Notice each place you can soften.',60),
mv('Rest','Stay still. Let your breath return to normal and let thoughts pass.',180),
mv('Return gently','Deepen your breath, wiggle your fingers and toes, then roll to one side and press up slowly.',30)]),
F('b-bridge','Supported bridge','A gentle backbend with a block under the pelvis.','standalone','Lying on back','Lying on back','Stretch',['Spine','Glutes','Chest'],['restorative','evening'],[
mv('Set up','Lie on your back with knees bent and feet hip width apart, close to your sitting bones.',20),
mv('Lift your hips','Press into your feet and lift your hips. Slide a block under your sacrum at a height that feels easy.',20),
mv('Rest on the block','Let the block hold your weight. Soften your jaw and belly and breathe slowly.',60),
mv('Release','Lift your hips, slide the block out and lower down one vertebra at a time.',15)]),
F('b-strap','Reclined hamstring stretch','A strap-supported stretch for tight hamstrings and calves.','standalone','Lying on back','Lying on back','Stretch',['Hamstrings','Calves','Hips'],['stretch','legs'],[
mv('Loop the strap','Lie back and hug one knee in. Loop the strap around the ball of that foot.',15),
mv('Straighten the leg','Reach the leg up and press through your heel. Keep your lower back relaxed and the other leg long.',45,true)]),
F('b-bolster',"Supported child's pose",'A restful forward fold over a bolster.','standalone',"Child's pose","Child's pose",'Stretch',['Spine','Hips','Upper back'],['restorative','evening'],[
mv('Set the bolster','Place a bolster lengthways between your knees and sit back toward your heels.',15),
mv('Fold over it','Fold forward and rest your chest and belly on the bolster.',60),
mv('Turn your head','Rest your cheek on the bolster. Switch sides halfway.',45,true)]),
F('b-t-seat-tab','Seated to tabletop','Turn over onto hands and knees.','transition','Seated','Tabletop','Floor',['Hips','Core'],['transition'],[mv('Come to tabletop','Turn onto your hands and knees, with wrists under shoulders and knees under hips.',15)]),
F('b-t-tab-seat','Tabletop to seated','Sit back and swing round to sit.','transition','Tabletop','Seated','Floor',['Hips','Core'],['transition'],[mv('Sit back','Sit back toward your heels, then swing your legs round and sit tall.',15)]),
F('b-t-tab-child',"Tabletop to child's pose",'Sink the hips back.','transition','Tabletop',"Child's pose",'Floor',['Hips','Spine'],['transition'],[mv('Sink back','Send your hips back toward your heels and rest your forehead down.',10)]),
F('b-t-child-tab',"Child's pose to tabletop",'Rise back onto hands and knees.','transition',"Child's pose",'Tabletop','Floor',['Hips','Spine'],['transition'],[mv('Rise up','Walk your hands in and lift your hips and chest to come back to hands and knees.',10)]),
F('b-t-seat-stand','Seated to standing','Come up from the floor to stand.','transition','Seated','Standing','Standing',['Legs','Core'],['transition'],[mv('Rise to standing','Come to hands and knees, tuck your toes, lift your hips and walk your feet in. Roll up to stand.',25)]),
F('b-t-dog-tab','Downward dog to tabletop','Lower the knees to the floor.','transition','Downward dog','Tabletop','Floor',['Shoulders','Core'],['transition'],[mv('Knees down','Lower your knees to the floor and return to hands and knees.',10)]),
F('b-fingers','Finger and hand stretches','Loosen stiff fingers and hands. Good after typing or gripping.','standalone','Seated','Seated','Stretch',['Hands','Wrists','Arms'],['fingers','desk','gentle'],[
mv('Fists and stars','Squeeze your hands into soft fists, then spread your fingers wide like stars. Repeat slowly with your breath.',30),
mv('Finger pulls','Gently draw each finger back with the other hand, one at a time, holding a few breaths on each. Never force it. Change hands halfway.',45,true),
mv('Prayer stretch','Press your palms together at your chest. Slowly lower your hands, keeping the palms pressed, until you feel a stretch through the wrists and fingers.',30),
mv('Piano fingers','Wiggle your fingers as if playing piano, then shake your hands out loosely.',20)]),
F('b-feet','Foot and toe care','Wake up tired feet and ankles with small, slow movements.','standalone','Seated','Seated','Stretch',['Feet','Ankles'],['feet','toes','gentle','desk'],[
mv('Toe lifts and presses','Plant your feet on the floor. Lift all your toes, then press them down, then lift just your big toes. Repeat slowly.',30),
mv('Toe spreads','Lift your toes and spread them wide, then let them relax. Repeat with your breath.',30),
mv('Point and flex','Lift one foot. Point your toes away, then flex them back toward you. Change feet halfway.',40,true),
mv('Ankle circles','Lift one foot and draw slow circles with it, one way and then the other. Change feet halfway.',40,true),
mv('Toe pull','Cross one foot over the opposite knee and gently pull your toes back. Hold and breathe. Change feet halfway.',40,true)])];
const EQ={'b-savasana':['Blanket','Bolster'],'b-bridge':['Block'],'b-strap':['Strap'],'b-bolster':['Bolster']};
BF.forEach(f=>{f.equipment=EQ[f.id]||[]});
const BR=[{id:'b-r-morning',name:'Morning wake-up',notes:'Floor, sun salutation, warrior shapes, then a lying wind-down.',builtin:true,items:['b-open','b-sun-a','b-warrior','b-t-stand-seat','b-t-seat-back','b-supine'].map((f,i)=>({uid:'bu'+i,flowId:f}))}];
window.YOGA_DATA={POS,AREAS,CATS,mv,BF,BR};
})();
