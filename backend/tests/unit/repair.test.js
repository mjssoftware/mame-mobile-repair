const Repair = require('../../src/models/Repair');
const { db } = require('../../src/config/database');

jest.mock('../../src/config/database');

describe('Repair Model', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });
    
    describe('findAll', () => {
        it('should return all repairs', async () => {
            const mockRepairs = [
                { id: 1, device_model: 'iPhone 13', status: 'pending' },
                { id: 2, device_model: 'Galaxy S21', status: 'completed' }
            ];
            
            db.allAsync.mockResolvedValue(mockRepairs);
            
            const repairs = await Repair.findAll();
            
            expect(repairs).toHaveLength(2);
            expect(db.allAsync).toHaveBeenCalled();
        });
        
        it('should filter by status', async () => {
            await Repair.findAll({ status: 'pending' });
            
            expect(db.allAsync).toHaveBeenCalledWith(
                expect.stringContaining('WHERE status = ?'),
                ['pending']
            );
        });
    });
    
    describe('create', () => {
        it('should create a new repair', async () => {
            const repairData = {
                device_model: 'iPhone 13',
                device_brand: 'Apple',
                issue_description: 'Broken screen'
            };
            
            db.runAsync.mockResolvedValue({ lastID: 1 });
            db.getAsync.mockResolvedValue({ id: 1, ...repairData });
            
            const repair = await Repair.create(repairData);
            
            expect(repair).toBeDefined();
            expect(repair.id).toBe(1);
        });
    });
});