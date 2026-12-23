// Team selection is a demo profile switch, not an authentication mechanism.
// Reloading the workspace also clears transient selections, open records and media.
const isTeamTwo=new URLSearchParams(location.search).get('team')==='2'
const teamName=isTeamTwo?'2팀':'1팀'
const otherTeam=isTeamTwo?'1팀':'2팀'
const currentLessonName=isTeamTwo?'우리 가운데 거하신 예수님':'길 잃은 양'
const previousLessonName=isTeamTwo?'모세와 율법, 성막':'돌아온 아들'
const lessonRef=isTeamTwo?'요한복음 1장 14절':'요한복음 10장 11절'
const lessonGoal=isTeamTwo?'성막과 열두 지파를 살펴보고 우리 가운데 오신 예수님을 배웁니다.':'목자가 양을 끝까지 돌보는 모습을 통해 하나님의 사랑을 알아봅니다.'
const lessonTheme=isTeamTwo?'은혜와 진리':'하나님의 사랑'
const teamTwoArt=(()=>{
 const tents=[[119,59],[180,50],[240,59],[73,87],[51,124],[66,160],[287,87],[309,124],[294,160],[115,185],[180,195],[245,185]]
 return `<svg class="tent-scene" viewBox="0 0 360 230" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <circle cx="258" cy="36" r="23" fill="#efbc59"/>
 <path fill="#fff" d="M38 43q-1-9 11-9c3-16 25-18 31-5q16-3 17 14zM185 26q0-8 10-8c4-11 21-12 25 1q9 0 10 7z"/>
 <path d="M6 124Q59 60 114 78Q162 41 207 69Q254 41 288 66L318 63L351 127Z" fill="#e8caaa"/>
 <path fill="#efd9ad" d="M9 126Q38 91 91 96Q135 66 202 89Q259 62 312 101L352 128Z"/>
 <ellipse fill="#f3dfb9" cx="180" cy="139" rx="178" ry="77"/>
 <ellipse fill="#faedcf" cx="180" cy="133" rx="145" ry="62"/>
 ${tents.map(([x,y],i)=>`<g transform="translate(${x} ${y})" stroke-linejoin="round">
 <ellipse cy="14" rx="24" ry="5" fill="#b98753" opacity=".22"/>
 <path d="M-21 12L-8-10 11-9 22 12Z" fill="${['#b17a55','#759487','#bd8158'][i%3]}" stroke="#73573f" stroke-width="1.7"/>
 <path d="M-21 12L-8-10 4 12Z" fill="#fff5db" stroke="#73573f" stroke-width="1.7"/>
 <path d="M-13 12L-8 1-4 12Z" fill="#73573f"/></g>`).join('')}
 <g class="tent-center"><path fill="#dbc094" d="M104 155L123 108H239L264 155L250 169H116Z"/>
 <g stroke="#79503c" stroke-width="2.3" stroke-linejoin="round">
 <path fill="#fff9eb" d="M102 151L118 99H242L258 151V160H102Z"/>
 <path fill="#8c5442" d="M133 112L153 80H217L236 112V140H133Z"/>
 <path fill="#c77950" d="M128 113L150 74H218L241 113Z"/>
 <path d="M150 74L175 113H128Z" fill="#ffe3a6"/>
 <path d="M133 113H175V141H133Z" fill="#fff2d9"/>
 <path d="M144 141V114H165V141" fill="#527b8e"/>
 <path d="M102 139H258V161H102Z" fill="#fff8e6"/>
 <path d="M100 136V163M126 136V163M152 136V163M208 136V163M234 136V163M260 136V163"/>
 <path d="M153 137H207V161H153Z" fill="#984960"/>
 <path stroke="#e9ac57" d="M163 139V161M197 139V161"/>
 <path stroke="#fff2dc" d="M172 139V161M188 139V161"/>
 <path d="M176 137H184V161H176Z" fill="#60708b" stroke="none"/>
 </g></g></svg>`
})()
