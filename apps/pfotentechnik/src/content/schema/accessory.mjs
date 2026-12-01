import {z} from 'astro/zod';
const relation=z.object({device:z.string().min(1),status:z.enum(['manufacturer-confirmed','documented','conditional','incompatible','unknown']),source:z.string().url(),checkedAt:z.coerce.date(),conditions:z.string().min(1).optional(),required:z.boolean().nullable().default(null)}).strict().superRefine((r,c)=>{if(r.status==='conditional'&&!r.conditions)c.addIssue({code:'custom',message:'Conditional compatibility needs concrete conditions.'});});
export const accessorySchema=z.object({
 type:z.enum(['filter','prefilter','pump','bowl','desiccant','cooling','liner','deodorizer','litter','mat','mount','collar','charger','adapter','tunnel','tag','hub','replacement','cleaning']),
 original:z.boolean(),deviceCategory:z.string().min(1),unit:z.enum(['piece','liter','kg']),
 relations:z.array(relation).min(1),
 variants:z.array(z.object({id:z.string().min(1),label:z.string().min(1),quantity:z.number().positive().nullable(),offerIds:z.array(z.string()),mpn:z.string().optional(),gtin:z.string().regex(/^\d{8,14}$/).optional(),asin:z.string().regex(/^[A-Z0-9]{10}$/).optional()}).strict()).min(1),
 replacementInterval:z.object({minDays:z.number().positive(),maxDays:z.number().positive(),source:z.string().url(),conditions:z.string().min(1).optional()}).strict().refine(v=>v.minDays<=v.maxDays).optional(),
 includedUnits:z.number().nonnegative().optional(),aliases:z.array(z.string()).default([]),
 imageSource:z.object({url:z.string().url(),permission:z.string().min(1),checkedAt:z.coerce.date()}).optional()
}).strict();
