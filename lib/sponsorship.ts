export const sponsorship = {
 'project-freeman': {
  title:'Support Christian Missionaries in Africa',
  description:'Explore missionary sponsorship with Project Freeman, a developing Christian initiative to support missionary welfare, ministry resources and Gospel outreach in under-resourced communities.',
  heading:'Stand with those who carry the Gospel',
  intro:'Missionaries serving under-resourced communities can face practical pressures that make continuing their work difficult. Project Freeman is intended to help churches and individual supporters strengthen missionary welfare and enable sustainable Gospel outreach.',
  options:[['Missionary welfare','Discuss support for identified needs such as essential living costs, transport and practical ministry expenses.'],['Outreach resources','Explore providing Bibles, Christian literature and appropriately identified materials for local outreach.'],['Church and mission partnerships','Discuss collaborative support with local churches and mission organisations, including how to verify needs and coordinate responsibly.']],
  safeguards:'Proposed support will be assessed alongside the missionary or ministry concerned, with agreed purposes and appropriate documentation. No individual sponsorship is advertised as active or matched until confirmed.',
  interest:'Missionary sponsorship',
  questions:[['Can a church sponsor a missionary?','Churches and mission groups can express interest in supporting missionary welfare or outreach through Project Freeman. Arrangements would be agreed after needs and eligibility have been assessed.'],['Can I make a recurring commitment?','You can indicate interest in regular support. There is no active recurring billing, and any future arrangement will need confirmation.']]
 },
 'redemption-wings': {
  title:'Support Christian Prison Outreach & Humanitarian Relief',
  description:'Discover Redemption Wings, a developing faith-based initiative for prison outreach, spiritual encouragement and humanitarian relief for vulnerable people and displaced families.',
  heading:'Restore hope and dignity',
  intro:'Redemption Wings proposes practical and spiritual support for people facing isolation, displacement and hardship. Rather than treating people as statistics, the initiative seeks to recognise individual dignity and coordinate help according to identified needs.',
  options:[['Prison ministry','Explore supporting approved visitation, Christian literature and pastoral encouragement in coordination with appropriate local partners.'],['Relief for vulnerable families','Discuss practical assistance such as essential supplies where genuine needs are identified.'],['Community restoration','Explore partnerships with churches and community organisations that understand the people they serve.']],
  safeguards:'Work involving prisons or vulnerable people will require appropriate permissions, safeguarding and responsible handling of personal information. Illustrative photographs are not evidence of completed activities.',
  interest:'Partner with a project',
  questions:[['Who is this initiative intended to serve?','Its proposed focus includes prisoners, displaced families and people facing serious hardship, subject to assessments and local partner arrangements.'],['Can organisations provide goods instead of money?','In-kind support may be discussed when suitable needs and delivery arrangements have been established. Do not send supplies before receiving confirmation.']]
 },
 'harmony-shelters': {
  title:'Support Housing for Widows, Orphans & Vulnerable Families',
  description:'Explore Harmony Shelters, a proposed Christian housing initiative for widows, orphans and families facing housing insecurity, including material and technical partnerships.',
  heading:'Help create a foundation for dignity',
  intro:'A safe place to live can offer stability and security for families. Harmony Shelters is a proposed housing intervention that brings together potential financial supporters, builders and technical partners to explore dignified shelter solutions for vulnerable households.',
  options:[['Housing sponsorship','Explore sponsoring a defined housing need once a verified project scope and budget are available.'],['Building materials','Discuss suitable building supplies with the project team before arranging delivery or procurement.'],['Professional expertise','Architects, engineers, contractors and other skilled partners can explore contributing to planning and delivery where appropriate.']],
  safeguards:'No construction site, beneficiary selection, budget or completed home is claimed on this page. Potential interventions will require needs assessment, land and building checks, safeguarding and a documented delivery plan.',
  interest:'Partner with a project',
  questions:[['Can I sponsor an entire home?','You may express interest. A confirmed project, costed scope and appropriate checks would be required before a specific sponsorship could be agreed.'],['Can building professionals get involved?','Yes, the initiative welcomes interest from technical and professional partners. Any engagement would depend on a defined and approved project scope.']]
 }
} as const;
export type SponsorshipSlug = keyof typeof sponsorship;
export function sponsorshipFor(slug:string){return sponsorship[slug as SponsorshipSlug];}
export function sponsorshipContact(slug:string,interest:string){return '/contact?'+new URLSearchParams({interest,project:slug}).toString();}
