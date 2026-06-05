export type Role = 'admin' | 'salesperson'

export type OverallCondition = 'retail-ready' | 'minor-recon' | 'major-recon' | 'wholesale'

export type Rating = 'G' | 'Y' | 'R' | 'NA' | null

export interface InspectionItem {
  rating: Rating
  note: string
}

export interface TireCorner {
  depth: number | null  // /32
  dot: string
}

export interface BrakeCorner {
  mm: number | null
}

export interface Profile {
  id: string
  email: string
  full_name: string
  role: Role
  created_at: string
}

export interface Report {
  id: string
  created_by: string
  created_at: string
  updated_at: string
  year_make_model_trim: string
  color_ext: string
  color_int: string
  odometer: number | null
  vin: string
  stock_number: string
  date_inspected: string
  inspected_by: string
  overall_condition: OverallCondition | null
  est_recon_cost: number | null
  inspection_data: Record<string, InspectionItem>
  tire_data: { LF?: TireCorner; RF?: TireCorner; LR?: TireCorner; RR?: TireCorner }
  brake_data: { LF?: BrakeCorner; RF?: BrakeCorner; LR?: BrakeCorner; RR?: BrakeCorner }
  fuel_level: number | null
  profiles?: Profile
}

export interface Comment {
  id: string
  report_id: string
  author_id: string
  body: string
  created_at: string
  profiles?: Profile
}

export const SECTIONS = {
  'road-test': {
    label: 'Road Test & Drivetrain',
    items: [
      { n: 1,  name: 'Engine Start', sub: 'Cold & warm start behavior' },
      { n: 2,  name: 'Engine Idle Quality', sub: 'Cold & warm, smoothness, hunting' },
      { n: 3,  name: 'Engine Operation', sub: 'Power, hesitation, misfires, smoke' },
      { n: 4,  name: 'Transmission / Shifting', sub: 'All modes, paddle response, TCU faults' },
      { n: 5,  name: 'Acceleration', sub: 'Pull, torque feel, launch control if equipped' },
      { n: 6,  name: 'Braking', sub: 'Pedal feel, pull, fade, ABS function' },
      { n: 7,  name: 'Steering', sub: 'Return-to-center, play, vibration, weight' },
      { n: 8,  name: 'AWD / Transfer Case', sub: 'Engagement, modes, binding' },
      { n: 9,  name: 'Cruise / Adaptive Cruise', sub: 'Set, resume, follow, cancel' },
      { n: 10, name: 'Parking Brake', sub: 'Engagement, release, hold' },
      { n: 11, name: 'Warning Lights / Fault Codes', sub: 'Scan tool read, all active DTCs' },
    ]
  },
  'exterior': {
    label: 'Exterior & Body',
    items: [
      { n: 12, name: 'Paint Condition', sub: 'All panels — note panel-level issues below' },
      { n: 13, name: 'Panel Gaps & Alignment', sub: 'Doors, hood, trunk/hatch, fenders' },
      { n: 14, name: 'Windshield', sub: 'Chips, cracks, delamination, wiper zone' },
      { n: 15, name: 'Glass — All Other', sub: 'Side, rear, sunroof glass condition' },
      { n: 16, name: 'Body Panels — Damage', sub: 'Dents, creases, rust, collision evidence' },
      { n: 17, name: 'Bumpers / Splitters / Diffusers', sub: 'Cracks, rash, fitment' },
      { n: 18, name: 'Convertible / Targa Top', sub: 'Operation, seals, leaks, fabric/glass' },
      { n: 19, name: 'Exterior Lighting', sub: 'All lights, lenses, moisture intrusion' },
      { n: 20, name: 'Mirrors', sub: 'Glass, fold, heat, blind spot if equipped' },
      { n: 21, name: 'Door Handles & Latches', sub: 'All doors, flush handles, emergency release' },
      { n: 22, name: 'Key Fobs / Smart Entry', sub: 'All keys present, function, battery' },
      { n: 23, name: 'Tires', sub: 'Tread depth (32nds), date code, matching set' },
      { n: 24, name: 'Wheels', sub: 'Curb rash, cracks, center caps, lug torque' },
      { n: 25, name: 'VIN Verification', sub: 'Dash, door jamb, documentation match' },
    ]
  },
  'interior': {
    label: 'Interior & Comfort Systems',
    items: [
      { n: 26, name: 'Seats — Leather / Fabric', sub: 'Bolsters, stitching, wear, tears, power function' },
      { n: 27, name: 'Carpets & Floor Mats', sub: 'Stains, tears, correct mats present' },
      { n: 28, name: 'Headliner', sub: 'Sagging, stains, sunroof surround' },
      { n: 29, name: 'Dashboard & Instrument Cluster', sub: 'Cracks, fading, warning indicators' },
      { n: 30, name: 'Door Cards & Trim Panels', sub: 'All doors, condition, clips, panels secure' },
      { n: 31, name: 'Center Console & Armrest', sub: 'Lid, latch, padding, storage' },
      { n: 32, name: 'Steering Wheel & Column', sub: 'Wrap wear, controls, tilt/telescoping' },
      { n: 33, name: 'Odor', sub: 'Smoke, mildew, coolant, fuel, pet' },
      { n: 34, name: 'HVAC — Heat & A/C', sub: 'All zones, blower speeds, defrost' },
      { n: 35, name: 'Infotainment / Navigation', sub: 'Screen, touch, CarPlay/AA, maps current' },
      { n: 36, name: 'Audio System', sub: 'All speakers, sub, amp, factory/aftermarket' },
      { n: 37, name: 'Windows & Sunroof / Moonroof', sub: 'All motors, seals, sunshade' },
      { n: 38, name: 'Central Locking & Alarm', sub: 'All doors, boot, frunk, remote start' },
      { n: 39, name: 'Passive Safety Systems', sub: 'Airbag light, seatbelts, pretensioners' },
      { n: 40, name: 'Horn', sub: '' },
      { n: 41, name: '12V Outlets / USB Ports', sub: 'All positions, function' },
      { n: 42, name: 'Accessories', sub: 'Note all aftermarket items present' },
    ]
  },
  'underhood': {
    label: 'Under Hood',
    items: [
      { n: 43, name: 'Visual Under Hood', sub: 'Leaks, burns, prior repair evidence, cleanliness' },
      { n: 44, name: 'Fluid Levels', sub: 'Oil, coolant, brake, PS, washer' },
      { n: 45, name: 'Battery', sub: 'Date code, voltage, CCA test' },
      { n: 46, name: 'Electrical System', sub: 'Wiring condition, fuse box, grounds' },
      { n: 47, name: 'Cooling System', sub: 'Hoses, clamps, radiator, overflow' },
      { n: 48, name: 'Brake System', sub: 'Master cylinder, booster, reservoir level' },
      { n: 49, name: 'Drive Belts', sub: 'Serpentine, timing if visible, tensioners' },
      { n: 50, name: 'A/C System', sub: 'Compressor, lines, condenser, charge' },
      { n: 51, name: 'Fuel System', sub: 'Visible lines, smell, injectors if accessible' },
      { n: 52, name: 'Maintenance Status', sub: 'Last service date/mileage, services due' },
      { n: 53, name: 'Ignition System', sub: 'Coils, plug wire condition if visible' },
    ]
  },
  'undervehicle': {
    label: 'Under Vehicle',
    items: [
      { n: 54, name: 'Frame / Unibody', sub: 'Cracks, welds, collision repair, rust' },
      { n: 55, name: 'Body / Underbody Condition', sub: 'Rust, undercoating, road rash' },
      { n: 56, name: 'Exhaust System', sub: 'Leaks, hangers, catalysts, tips' },
      { n: 57, name: 'Brake Pads', sub: 'All corners — thickness estimate' },
      { n: 58, name: 'Brake Rotors', sub: 'Grooves, heat cracks, runout' },
      { n: 59, name: 'Calipers', sub: 'Leaks, slide pins, hardware' },
      { n: 60, name: 'Brake Hydraulics', sub: 'Lines, hoses, fittings' },
      { n: 61, name: 'Shocks / Struts', sub: 'Leaks, condition, adjustable if equipped' },
      { n: 62, name: 'Springs', sub: 'Coilovers, air suspension, ride height' },
      { n: 63, name: 'Sway Bars & End Links', sub: '' },
      { n: 64, name: 'Control Arms & Bushings', sub: 'All corners, compliance, condition' },
      { n: 65, name: 'Ball Joints', sub: '' },
      { n: 66, name: 'Steering Linkage & Rack', sub: 'Tie rods, boots, leaks, play' },
      { n: 67, name: 'Driveshaft / Axles / CV Boots', sub: '' },
      { n: 68, name: 'Transmission / Differential', sub: 'Leaks, mounts, fluid condition' },
      { n: 69, name: 'Park Brake Cables', sub: '' },
      { n: 70, name: 'Fuel Level', sub: '' },
    ]
  },
} as const

export const OVERALL_LABELS: Record<string, string> = {
  'retail-ready': 'Retail Ready',
  'minor-recon': 'Minor Recon',
  'major-recon': 'Major Recon',
  'wholesale': 'Wholesale / Pass',
}

export const OVERALL_COLORS: Record<string, string> = {
  'retail-ready': 'bg-green-100 text-green-800',
  'minor-recon': 'bg-yellow-100 text-yellow-800',
  'major-recon': 'bg-orange-100 text-orange-800',
  'wholesale': 'bg-red-100 text-red-800',
}

export const FUEL_LABELS = ['E', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞', 'F']
