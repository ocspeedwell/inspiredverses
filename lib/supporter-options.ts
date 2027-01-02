export const categories={individual:'Individual',church:'Church / ministry',foundation:'Foundation',organisation:'Organisation',other:'Other'};
export const stages={new:'New',contacted:'Contacted',discussion:'In discussion',interest_confirmed:'Interest confirmed',paused:'Paused',closed:'Closed'};
export const causes={general:'General mission','project-freeman':'Project Freeman','redemption-wings':'Redemption Wings','harmony-shelters':'Harmony Shelters'};
export const currencies={NGN:'NGN',USD:'USD',GBP:'GBP',EUR:'EUR',CAD:'CAD'};
export const cadences={undecided:'Undecided',one_time:'One-time',monthly:'Monthly'};
export type Prospect={id:string;source_enquiry_id:string|null;name:string;email:string;organisation:string;category:string;project:string;stage:string;amount:string|null;currency:string;cadence:string;follow_up:string|null;updated_at:string};
export const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v);
