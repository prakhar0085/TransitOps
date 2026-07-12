import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load env variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import User from '../models/User.js';
import Vehicle from '../models/Vehicle.js';
import Driver from '../models/Driver.js';
import Trip from '../models/Trip.js';
import MaintenanceLog from '../models/MaintenanceLog.js';
import FuelLog from '../models/FuelLog.js';
import Expense from '../models/Expense.js';

const seedData = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to database. Cleaning collections...');

    // Clear existing data
    await User.deleteMany();
    await Vehicle.deleteMany();
    await Driver.deleteMany();
    await Trip.deleteMany();
    await MaintenanceLog.deleteMany();
    await FuelLog.deleteMany();
    await Expense.deleteMany();

    console.log('Collections cleared. Inserting Users...');

    // 1. Seed Users (pre-save hook hashes password)
    const users = await User.create([
      {
        name: 'Amit Patel',
        email: 'fleet@transitops.com',
        password: 'password123',
        role: 'Fleet Manager',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      },
      {
        name: 'Suresh Raina',
        email: 'dispatcher@transitops.com',
        password: 'password123',
        role: 'Dispatcher',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      },
      {
        name: 'Pooja Hegde',
        email: 'safety@transitops.com',
        password: 'password123',
        role: 'Safety Officer',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      },
      {
        name: 'Rohan Sharma',
        email: 'finance@transitops.com',
        password: 'password123',
        role: 'Financial Analyst',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
      },
    ]);

    const managerId = users[0]._id;
    const dispatcherId = users[1]._id;
    const safetyId = users[2]._id;
    const financeId = users[3]._id;

    console.log('Users seeded. Inserting Vehicles...');

    // 2. Seed Vehicles
    const vehiclesData = [
      { registrationNumber: 'KA-03-ME-4821', vehicleName: 'Eicher Pro 2049', model: '2023', type: 'Container', maximumLoadCapacity: 3500, odometer: 15450, acquisitionCost: 1450000, status: 'Available', region: 'Bengaluru', purchaseDate: new Date('2023-01-15') },
      { registrationNumber: 'MH-02-FG-7890', vehicleName: 'TATA Ace Gold', model: '2022', type: 'Van', maximumLoadCapacity: 750, odometer: 24800, acquisitionCost: 550000, status: 'Available', region: 'Mumbai', purchaseDate: new Date('2022-04-10') },
      { registrationNumber: 'DL-01-CA-1234', vehicleName: 'Mahindra Bolero Pik-Up', model: '2022', type: 'Van', maximumLoadCapacity: 1250, odometer: 32000, acquisitionCost: 850000, status: 'On Trip', region: 'Delhi', purchaseDate: new Date('2022-06-20') },
      { registrationNumber: 'HR-55-XY-5678', vehicleName: 'BharatBenz 2823R', model: '2021', type: 'Truck', maximumLoadCapacity: 18000, odometer: 78500, acquisitionCost: 3200000, status: 'Available', region: 'Delhi', purchaseDate: new Date('2021-02-18') },
      { registrationNumber: 'TS-09-UB-8899', vehicleName: 'Eicher Pro 6028', model: '2023', type: 'Container', maximumLoadCapacity: 15000, odometer: 12200, acquisitionCost: 2800000, status: 'In Shop', region: 'Hyderabad', purchaseDate: new Date('2023-08-11') },
      { registrationNumber: 'MH-12-PQ-9000', vehicleName: 'TATA LPT 1612', model: '2015', type: 'Truck', maximumLoadCapacity: 10000, odometer: 185000, acquisitionCost: 1200000, status: 'Retired', region: 'Pune', purchaseDate: new Date('2015-05-15') },
      { registrationNumber: 'KA-51-AB-1122', vehicleName: 'Mahindra Supro Profit', model: '2023', type: 'Van', maximumLoadCapacity: 900, odometer: 8300, acquisitionCost: 650000, status: 'Available', region: 'Bengaluru', purchaseDate: new Date('2023-03-20') },
      { registrationNumber: 'DL-03-KB-4433', vehicleName: 'Ashok Leyland Partner', model: '2022', type: 'Container', maximumLoadCapacity: 4000, odometer: 42100, acquisitionCost: 1100000, status: 'On Trip', region: 'Delhi', purchaseDate: new Date('2022-09-12') },
      { registrationNumber: 'TN-07-CM-5566', vehicleName: 'TATA Prima 5530.S', model: '2022', type: 'Trailer', maximumLoadCapacity: 40000, odometer: 63000, acquisitionCost: 4500000, status: 'Available', region: 'Chennai', purchaseDate: new Date('2022-10-25') },
      { registrationNumber: 'MH-43-UT-6677', vehicleName: 'Force Shaktiman', model: '2020', type: 'Truck', maximumLoadCapacity: 6000, odometer: 51200, acquisitionCost: 1650000, status: 'Available', region: 'Mumbai', purchaseDate: new Date('2020-11-30') },
      { registrationNumber: 'TS-08-EF-9911', vehicleName: 'Mahindra Alfa Cargo', model: '2023', type: 'Three-Wheeler', maximumLoadCapacity: 500, odometer: 4900, acquisitionCost: 320000, status: 'Available', region: 'Hyderabad', purchaseDate: new Date('2023-07-10') },
      { registrationNumber: 'KA-04-ND-3344', vehicleName: 'TATA Ultra T.7', model: '2022', type: 'Truck', maximumLoadCapacity: 4500, odometer: 21600, acquisitionCost: 1250000, status: 'Available', region: 'Bengaluru', purchaseDate: new Date('2022-05-18') },
      { registrationNumber: 'DL-02-ZC-7788', vehicleName: 'Eicher Pro 3015', model: '2021', type: 'Container', maximumLoadCapacity: 9500, odometer: 58000, acquisitionCost: 2100000, status: 'In Shop', region: 'Delhi', purchaseDate: new Date('2021-08-22') },
      { registrationNumber: 'MH-14-GH-2211', vehicleName: 'BharatBenz 1917R', model: '2023', type: 'Truck', maximumLoadCapacity: 10500, odometer: 14000, acquisitionCost: 2400000, status: 'Available', region: 'Pune', purchaseDate: new Date('2023-05-05') },
      { registrationNumber: 'AP-09-VC-8800', vehicleName: 'Mahindra Bolero Maxx', model: '2023', type: 'Van', maximumLoadCapacity: 1300, odometer: 9600, acquisitionCost: 780000, status: 'Available', region: 'Hyderabad', purchaseDate: new Date('2023-09-12') },
    ];
    const vehicles = await Vehicle.create(vehiclesData);

    console.log('Vehicles seeded. Inserting Drivers...');

    // 3. Seed Drivers
    const driversData = [
      { name: 'Rajesh Kumar', licenseNumber: 'DL1420200004561', licenseCategory: 'HMV', licenseExpiryDate: new Date('2028-10-12'), contactNumber: '+91 98765 43210', safetyScore: 95, status: 'Available', region: 'Delhi' },
      { name: 'Sunil Sharma', licenseNumber: 'MH0220180007891', licenseCategory: 'HMV', licenseExpiryDate: new Date('2029-05-15'), contactNumber: '+91 91234 56789', safetyScore: 88, status: 'On Trip', region: 'Mumbai' },
      { name: 'Amit Verma', licenseNumber: 'DL0120150001234', licenseCategory: 'LMV', licenseExpiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), contactNumber: '+91 92345 67890', safetyScore: 72, status: 'Available', region: 'Delhi' }, // Expires in 15 days
      { name: 'Vijay Yadav', licenseNumber: 'HR5520100005678', licenseCategory: 'HMV', licenseExpiryDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), contactNumber: '+91 93456 78901', safetyScore: 82, status: 'Off Duty', region: 'Delhi' }, // Expired
      { name: 'Sandeep Patil', licenseNumber: 'MH1220110009000', licenseCategory: 'HMV', licenseExpiryDate: new Date('2027-04-18'), contactNumber: '+91 94567 89012', safetyScore: 45, status: 'Suspended', region: 'Pune' },
      { name: 'Suresh Naidu', licenseNumber: 'TS0920190008899', licenseCategory: 'HMV', licenseExpiryDate: new Date('2028-09-30'), contactNumber: '+91 95678 90123', safetyScore: 92, status: 'Available', region: 'Hyderabad' },
      { name: 'Karthik Selvam', licenseNumber: 'TN0720210005566', licenseCategory: 'HMV', licenseExpiryDate: new Date('2029-11-20'), contactNumber: '+91 96789 01234', safetyScore: 78, status: 'Available', region: 'Chennai' },
      { name: 'Sachin Tendulkar', licenseNumber: 'MH4320050006677', licenseCategory: 'LMV', licenseExpiryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), contactNumber: '+91 97890 12345', safetyScore: 98, status: 'Available', region: 'Mumbai' }, // Expires in 4 days
      { name: 'Mahesh Babu', licenseNumber: 'AP0920120008800', licenseCategory: 'HMV', licenseExpiryDate: new Date('2030-01-05'), contactNumber: '+91 98901 23456', safetyScore: 85, status: 'Available', region: 'Hyderabad' },
      { name: 'Vikram Rathore', licenseNumber: 'DL0320140004433', licenseCategory: 'HMV', licenseExpiryDate: new Date('2029-03-22'), contactNumber: '+91 99012 34567', safetyScore: 65, status: 'On Trip', region: 'Delhi' },
      { name: 'Anand Gopal', licenseNumber: 'MH1420220002211', licenseCategory: 'HMV', licenseExpiryDate: new Date('2032-12-15'), contactNumber: '+91 90123 45678', safetyScore: 80, status: 'Available', region: 'Pune' },
      { name: 'Ram Charan', licenseNumber: 'TS0820230009911', licenseCategory: 'HMV', licenseExpiryDate: new Date('2033-08-11'), contactNumber: '+91 91230 45678', safetyScore: 90, status: 'Available', region: 'Hyderabad' },
    ];
    const drivers = await Driver.create(driversData);

    console.log('Drivers seeded. Inserting Trips...');

    // 4. Seed Trips (20 trips: 17 completed, 2 dispatched, 1 cancelled)
    // Find matching vehicles and drivers
    const vKA_Eicher = vehicles.find(v => v.registrationNumber === 'KA-03-ME-4821');
    const vMH_Ace = vehicles.find(v => v.registrationNumber === 'MH-02-FG-7890');
    const vDL_Bolero = vehicles.find(v => v.registrationNumber === 'DL-01-CA-1234'); // On Trip
    const vHR_Benz = vehicles.find(v => v.registrationNumber === 'HR-55-XY-5678');
    const vTS_Eicher = vehicles.find(v => v.registrationNumber === 'TS-09-UB-8899');
    const vKA_Supro = vehicles.find(v => v.registrationNumber === 'KA-51-AB-1122');
    const vDL_Partner = vehicles.find(v => v.registrationNumber === 'DL-03-KB-4433'); // On Trip
    const vTN_Prima = vehicles.find(v => v.registrationNumber === 'TN-07-CM-5566');
    const vMH_Force = vehicles.find(v => v.registrationNumber === 'MH-43-UT-6677');
    const vTS_Alfa = vehicles.find(v => v.registrationNumber === 'TS-08-EF-9911');
    const vKA_Ultra = vehicles.find(v => v.registrationNumber === 'KA-04-ND-3344');
    const vMH_Benz = vehicles.find(v => v.registrationNumber === 'MH-14-GH-2211');
    const vAP_Bolero = vehicles.find(v => v.registrationNumber === 'AP-09-VC-8800');

    const dRajesh = drivers.find(d => d.name === 'Rajesh Kumar');
    const dSunil = drivers.find(d => d.name === 'Sunil Sharma'); // On Trip
    const dSuresh = drivers.find(d => d.name === 'Suresh Naidu');
    const dKarthik = drivers.find(d => d.name === 'Karthik Selvam');
    const dMahesh = drivers.find(d => d.name === 'Mahesh Babu');
    const dVikram = drivers.find(d => d.name === 'Vikram Rathore'); // On Trip
    const dAnand = drivers.find(d => d.name === 'Anand Gopal');
    const dRam = drivers.find(d => d.name === 'Ram Charan');

    const tripsData = [
      // Completed Trips (17)
      { tripId: 'TRIP-1001', source: 'Bengaluru', destination: 'Chennai', vehicle: vKA_Eicher._id, driver: dRajesh._id, cargoWeight: 3000, plannedDistance: 350, actualDistance: 355, revenue: 45000, status: 'Completed', dispatchDate: new Date('2026-06-01T08:00:00'), completionDate: new Date('2026-06-01T18:00:00'), startingOdometer: 10000, finalOdometer: 10355, fuelConsumed: 45, createdBy: dispatcherId },
      { tripId: 'TRIP-1002', source: 'Mumbai', destination: 'Pune', vehicle: vMH_Ace._id, driver: dSunil._id, cargoWeight: 500, plannedDistance: 150, actualDistance: 148, revenue: 12000, status: 'Completed', dispatchDate: new Date('2026-06-03T09:00:00'), completionDate: new Date('2026-06-03T13:30:00'), startingOdometer: 20000, finalOdometer: 20148, fuelConsumed: 12, createdBy: dispatcherId },
      { tripId: 'TRIP-1003', source: 'Delhi', destination: 'Jaipur', vehicle: vHR_Benz._id, driver: dVikram._id, cargoWeight: 15000, plannedDistance: 270, actualDistance: 275, revenue: 95000, status: 'Completed', dispatchDate: new Date('2026-06-05T06:00:00'), completionDate: new Date('2026-06-05T14:00:00'), startingOdometer: 70000, finalOdometer: 70275, fuelConsumed: 90, createdBy: dispatcherId },
      { tripId: 'TRIP-1004', source: 'Bengaluru', destination: 'Hyderabad', vehicle: vKA_Supro._id, driver: dSuresh._id, cargoWeight: 800, plannedDistance: 570, actualDistance: 572, revenue: 22000, status: 'Completed', dispatchDate: new Date('2026-06-07T07:00:00'), completionDate: new Date('2026-06-08T09:00:00'), startingOdometer: 5000, finalOdometer: 5572, fuelConsumed: 38, createdBy: dispatcherId },
      { tripId: 'TRIP-1005', source: 'Chennai', destination: 'Bengaluru', vehicle: vTN_Prima._id, driver: dKarthik._id, cargoWeight: 35000, plannedDistance: 350, actualDistance: 350, revenue: 180000, status: 'Completed', dispatchDate: new Date('2026-06-10T21:00:00'), completionDate: new Date('2026-06-11T08:00:00'), startingOdometer: 55000, finalOdometer: 55350, fuelConsumed: 140, createdBy: dispatcherId },
      { tripId: 'TRIP-1006', source: 'Mumbai', destination: 'Nashik', vehicle: vMH_Force._id, driver: dAnand._id, cargoWeight: 5000, plannedDistance: 170, actualDistance: 172, revenue: 28000, status: 'Completed', dispatchDate: new Date('2026-06-12T10:00:00'), completionDate: new Date('2026-06-12T16:00:00'), startingOdometer: 45000, finalOdometer: 45172, fuelConsumed: 28, createdBy: dispatcherId },
      { tripId: 'TRIP-1007', source: 'Hyderabad', destination: 'Secunderabad', vehicle: vTS_Alfa._id, driver: dRam._id, cargoWeight: 400, plannedDistance: 25, actualDistance: 28, revenue: 3500, status: 'Completed', dispatchDate: new Date('2026-06-14T11:00:00'), completionDate: new Date('2026-06-14T12:30:00'), startingOdometer: 4000, finalOdometer: 4028, fuelConsumed: 2, createdBy: dispatcherId },
      { tripId: 'TRIP-1008', source: 'Bengaluru', destination: 'Tumakuru', vehicle: vKA_Ultra._id, driver: dRajesh._id, cargoWeight: 4000, plannedDistance: 70, actualDistance: 71, revenue: 11000, status: 'Completed', dispatchDate: new Date('2026-06-15T08:00:00'), completionDate: new Date('2026-06-15T11:00:00'), startingOdometer: 18000, finalOdometer: 18071, fuelConsumed: 12, createdBy: dispatcherId },
      { tripId: 'TRIP-1009', source: 'Pune', destination: 'Mumbai', vehicle: vMH_Benz._id, driver: dAnand._id, cargoWeight: 8000, plannedDistance: 150, actualDistance: 152, revenue: 52000, status: 'Completed', dispatchDate: new Date('2026-06-16T09:00:00'), completionDate: new Date('2026-06-16T14:00:00'), startingOdometer: 10000, finalOdometer: 10152, fuelConsumed: 48, createdBy: dispatcherId },
      { tripId: 'TRIP-1010', source: 'Hyderabad', destination: 'Vijayawada', vehicle: vAP_Bolero._id, driver: dMahesh._id, cargoWeight: 1200, plannedDistance: 275, actualDistance: 276, revenue: 19000, status: 'Completed', dispatchDate: new Date('2026-06-18T05:00:00'), completionDate: new Date('2026-06-18T12:00:00'), startingOdometer: 8000, finalOdometer: 8276, fuelConsumed: 22, createdBy: dispatcherId },
      { tripId: 'TRIP-1011', source: 'Bengaluru', destination: 'Mysuru', vehicle: vKA_Eicher._id, driver: dSuresh._id, cargoWeight: 3200, plannedDistance: 145, actualDistance: 146, revenue: 20000, status: 'Completed', dispatchDate: new Date('2026-06-20T08:00:00'), completionDate: new Date('2026-06-20T12:30:00'), startingOdometer: 10355, finalOdometer: 10501, fuelConsumed: 18, createdBy: dispatcherId },
      { tripId: 'TRIP-1012', source: 'Mumbai', destination: 'Gujarat border', vehicle: vMH_Ace._id, driver: dSunil._id, cargoWeight: 600, plannedDistance: 130, actualDistance: 135, revenue: 15000, status: 'Completed', dispatchDate: new Date('2026-06-22T06:00:00'), completionDate: new Date('2026-06-22T11:00:00'), startingOdometer: 20148, finalOdometer: 20283, fuelConsumed: 11, createdBy: dispatcherId },
      { tripId: 'TRIP-1013', source: 'Delhi', destination: 'Agra', vehicle: vHR_Benz._id, driver: dVikram._id, cargoWeight: 16000, plannedDistance: 230, actualDistance: 232, revenue: 80000, status: 'Completed', dispatchDate: new Date('2026-06-24T04:00:00'), completionDate: new Date('2026-06-24T10:00:00'), startingOdometer: 70275, finalOdometer: 70507, fuelConsumed: 78, createdBy: dispatcherId },
      { tripId: 'TRIP-1014', source: 'Chennai', destination: 'Coimbatore', vehicle: vTN_Prima._id, driver: dKarthik._id, cargoWeight: 38000, plannedDistance: 500, actualDistance: 504, revenue: 240000, status: 'Completed', dispatchDate: new Date('2026-06-26T18:00:00'), completionDate: new Date('2026-06-27T08:00:00'), startingOdometer: 55350, finalOdometer: 55854, fuelConsumed: 198, createdBy: dispatcherId },
      { tripId: 'TRIP-1015', source: 'Mumbai', destination: 'Vapi', vehicle: vMH_Force._id, driver: dAnand._id, cargoWeight: 5200, plannedDistance: 170, actualDistance: 171, revenue: 32000, status: 'Completed', dispatchDate: new Date('2026-06-28T09:00:00'), completionDate: new Date('2026-06-28T14:00:00'), startingOdometer: 45172, finalOdometer: 45343, fuelConsumed: 26, createdBy: dispatcherId },
      { tripId: 'TRIP-1016', source: 'Hyderabad', destination: 'Warangal', vehicle: vAP_Bolero._id, driver: dRam._id, cargoWeight: 1100, plannedDistance: 150, actualDistance: 149, revenue: 13500, status: 'Completed', dispatchDate: new Date('2026-06-29T08:00:00'), completionDate: new Date('2026-06-29T13:00:00'), startingOdometer: 8276, finalOdometer: 8425, fuelConsumed: 12, createdBy: dispatcherId },
      { tripId: 'TRIP-1017', source: 'Bengaluru', destination: 'Kolar', vehicle: vKA_Supro._id, driver: dRajesh._id, cargoWeight: 750, plannedDistance: 70, actualDistance: 72, revenue: 6000, status: 'Completed', dispatchDate: new Date('2026-06-30T10:00:00'), completionDate: new Date('2026-06-30T13:00:00'), startingOdometer: 5572, finalOdometer: 5644, fuelConsumed: 5, createdBy: dispatcherId },

      // Dispatched (Active) Trips (2)
      { tripId: 'TRIP-1018', source: 'Delhi', destination: 'Chandigarh', vehicle: vDL_Bolero._id, driver: dVikram._id, cargoWeight: 1000, plannedDistance: 250, revenue: 15000, status: 'Dispatched', dispatchDate: new Date('2026-07-11T09:00:00'), startingOdometer: 32000, createdBy: dispatcherId },
      { tripId: 'TRIP-1019', source: 'Delhi', destination: 'Ludhiana', vehicle: vDL_Partner._id, driver: dSunil._id, cargoWeight: 3500, plannedDistance: 310, revenue: 48000, status: 'Dispatched', dispatchDate: new Date('2026-07-12T06:00:00'), startingOdometer: 42100, createdBy: dispatcherId },

      // Draft Trips (2)
      { tripId: 'TRIP-1020', source: 'Chennai', destination: 'Nellore', vehicle: vTN_Prima._id, driver: dKarthik._id, cargoWeight: 22000, plannedDistance: 175, revenue: 95000, status: 'Draft', startingOdometer: 63000, createdBy: dispatcherId },
      { tripId: 'TRIP-1021', source: 'Bengaluru', destination: 'Shivamogga', vehicle: vKA_Ultra._id, driver: dRajesh._id, cargoWeight: 3000, plannedDistance: 300, revenue: 38000, status: 'Draft', startingOdometer: 21600, createdBy: dispatcherId },

      // Cancelled Trips (1)
      { tripId: 'TRIP-1022', source: 'Pune', destination: 'Satara', vehicle: vMH_Benz._id, driver: dAnand._id, cargoWeight: 6000, plannedDistance: 110, revenue: 20000, status: 'Cancelled', startingOdometer: 14000, createdBy: dispatcherId },
    ];
    const trips = await Trip.create(tripsData);

    console.log('Trips seeded. Inserting Maintenance Logs...');

    // 5. Seed Maintenance Logs
    const maintenanceData = [
      { vehicle: vTS_Eicher._id, maintenanceType: 'Repair', description: 'Engine overheating issue and radiator flush', startDate: new Date('2026-07-10'), cost: 18500, serviceProvider: 'Eicher Authorised Service, Hyderabad', status: 'In Progress', odometerAtService: 12200 },
      { vehicle: vMH_Ace._id, maintenanceType: 'Oil Change', description: 'Scheduled engine oil and oil filter change', startDate: new Date('2026-05-10'), completionDate: new Date('2026-05-10'), cost: 3500, serviceProvider: 'TATA Motors Workshop, Mumbai', status: 'Completed', odometerAtService: 18900 },
      { vehicle: vHR_Benz._id, maintenanceType: 'Tyre Replacement', description: 'Replaced rear axle dual tyres', startDate: new Date('2026-05-20'), completionDate: new Date('2026-05-21'), cost: 42000, serviceProvider: 'MRF T&S, Gurgaon', status: 'Completed', odometerAtService: 72000 },
      { vehicle: vKA_Ultra._id, maintenanceType: 'Routine', description: 'General brake pad replacement and wheel alignment', startDate: new Date('2026-06-10'), completionDate: new Date('2026-06-11'), cost: 12500, serviceProvider: 'Bosch Car Service, Bengaluru', status: 'Completed', odometerAtService: 19800 },
      { vehicle: vTN_Prima._id, maintenanceType: 'Inspection', description: 'Fitness certification inspection', startDate: new Date('2026-06-15'), completionDate: new Date('2026-06-15'), cost: 4500, serviceProvider: 'RTO Authorised Inspection Center, Chennai', status: 'Completed', odometerAtService: 58000 },
      { vehicle: vMH_Force._id, maintenanceType: 'Routine', description: 'Air filter, fuel filter replacement', startDate: new Date('2026-07-05'), completionDate: new Date('2026-07-05'), cost: 6800, serviceProvider: 'Force Motors Direct Service, Mumbai', status: 'Completed', odometerAtService: 49500 },
      { vehicle: vAP_Bolero._id, maintenanceType: 'Other', description: 'Cargo deck welding repair', startDate: new Date('2026-07-02'), completionDate: new Date('2026-07-03'), cost: 3200, serviceProvider: 'Local Bodybuilders, Vijayawada', status: 'Completed', odometerAtService: 8900 },
      { vehicle: vKA_Supro._id, maintenanceType: 'Oil Change', description: 'Engine oil change and general inspection', startDate: new Date('2026-07-15'), cost: 2800, serviceProvider: 'Mahindra Service Center, Bengaluru', status: 'Scheduled', odometerAtService: 8300 },
    ];
    const maintenanceLogs = await MaintenanceLog.create(maintenanceData);

    console.log('Maintenance logs seeded. Inserting Fuel Logs...');

    // 6. Seed Fuel Logs (20 logs linked to completed trips or vehicles)
    const completedTrips = trips.filter(t => t.status === 'Completed');
    const fuelLogsData = [];
    const expensesData = [];

    // Base fuel rate in India ~ ₹100/liter
    const fuelRate = 100;

    for (let i = 0; i < completedTrips.length; i++) {
      const trip = completedTrips[i];
      const liters = trip.fuelConsumed;
      const cost = liters * fuelRate;
      
      fuelLogsData.push({
        vehicle: trip.vehicle,
        trip: trip._id,
        liters: liters,
        cost: cost,
        fuelPricePerLiter: fuelRate,
        date: trip.completionDate,
        odometer: trip.finalOdometer,
        createdBy: dispatcherId,
      });

      // Also create a fuel expense
      expensesData.push({
        vehicle: trip.vehicle,
        trip: trip._id,
        category: 'Fuel',
        description: `Fuel for trip ${trip.tripId} from ${trip.source} to ${trip.destination}`,
        amount: cost,
        date: trip.completionDate,
        createdBy: dispatcherId,
      });
    }

    // Add extra fuel logs to reach at least 20 logs (we have 17 completed trips)
    const extraFuelVehicles = [vKA_Eicher, vMH_Ace, vHR_Benz];
    for (let i = 0; i < 3; i++) {
      const v = extraFuelVehicles[i];
      const liters = 30 + i * 5;
      const cost = liters * fuelRate;
      fuelLogsData.push({
        vehicle: v._id,
        liters: liters,
        cost: cost,
        fuelPricePerLiter: fuelRate,
        date: new Date(`2026-07-05T12:00:00`),
        odometer: v.odometer - 200,
        createdBy: dispatcherId,
      });

      expensesData.push({
        vehicle: v._id,
        category: 'Fuel',
        description: `Regular top-up at HP Pump`,
        amount: cost,
        date: new Date(`2026-07-05T12:00:00`),
        createdBy: dispatcherId,
      });
    }

    const fuelLogs = await FuelLog.create(fuelLogsData);
    console.log('Fuel logs seeded.');

    // 7. Seed Expenses (20 logs: we already have 20 fuel expenses above, let's add Toll, Maintenance, Insurance, etc. to make it rich)
    // Add completed maintenance expenses
    const completedMaintenance = maintenanceLogs.filter(m => m.status === 'Completed');
    for (const m of completedMaintenance) {
      expensesData.push({
        vehicle: m.vehicle,
        category: 'Maintenance',
        description: `Maintenance expense: ${m.maintenanceType} - ${m.description}`,
        amount: m.cost,
        date: m.completionDate || m.startDate,
        createdBy: managerId,
      });
    }

    // Add some Toll, Insurance and Other expenses
    expensesData.push(
      { vehicle: vKA_Eicher._id, category: 'Toll', description: 'NH4 Toll Plaza Bengaluru-Chennai', amount: 1550, date: new Date('2026-06-01'), createdBy: dispatcherId },
      { vehicle: vHR_Benz._id, category: 'Toll', description: 'Eastern Peripheral Expressway toll charges', amount: 3200, date: new Date('2026-06-05'), createdBy: dispatcherId },
      { vehicle: vTN_Prima._id, category: 'Toll', description: 'Chennai-Madurai highways tolls', amount: 4800, date: new Date('2026-06-10'), createdBy: dispatcherId },
      { vehicle: vTN_Prima._id, category: 'Insurance', description: 'Annual commercial vehicle comprehensive insurance', amount: 75000, date: new Date('2026-06-25'), createdBy: financeId },
      { vehicle: vKA_Eicher._id, category: 'Insurance', description: 'Annual commercial vehicle third-party cover', amount: 32000, date: new Date('2026-06-15'), createdBy: financeId },
      { vehicle: vMH_Ace._id, category: 'Repair', description: 'Side mirror replacement', amount: 800, date: new Date('2026-06-18'), createdBy: managerId },
      { vehicle: vDL_Bolero._id, category: 'Other', description: 'Driver allowance & lodging', amount: 2500, date: new Date('2026-07-11'), createdBy: dispatcherId }
    );

    await Expense.create(expensesData);
    console.log('Expenses seeded successfully.');

    console.log('Database Seeding Completed Successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
