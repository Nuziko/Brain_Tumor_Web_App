from sqlmodel import select
from sqlalchemy.orm import selectinload
from ..db.db import AsyncSession
from ..models.DoctorModel import Doctor
from ..models.RuleModel import Rule
from ..schemas.DoctorSchemas import DoctorCreate,DoctorUpdate
from ..schemas.common import LatestSymptoms
from ..models.PatientModel import Patient
from ..schemas.types import Seizures
from ..schemas.RuleSchemas import Rule as RuleSchamas
from ..schemas.GeneralSymptomsSchemas import GeneralSymptomsBase
from ..schemas.SpecificSymptomsSchemas import SpecificSymptomsBase
import requests

class DoctorServices:
    
    def update(self,doctor:Doctor,doctor_data:DoctorUpdate,session:AsyncSession):
        for k,v in doctor_data.model_dump(exclude_unset=True).items():
            setattr(doctor, k, v)
        session.add(doctor)
        return doctor
    
        
    async def get(self,doctor_id:str,session:AsyncSession)->Doctor:
        doctor = await session.get(Doctor, doctor_id)
        return doctor 
    
    
        
    
    async def get_all(self,session:AsyncSession,page:int=1,limit:int=100):
        statement = select(Doctor).offset((page-1)*limit).limit(limit)
        result = await session.exec(statement)
        return result.all() 
    
    
    def add( self,doctor_data:DoctorCreate,session:AsyncSession):
        doctor =Doctor(**(doctor_data.model_dump()))
        session.add(doctor)
        return doctor 
    
    async def get_by_user_id(self,user_id:str,session:AsyncSession):
        statement = select(Doctor).where(Doctor.user_id == user_id)
        doctor = (await session.exec(statement)).first()
        return doctor

    async def get_rule(self,rule_id:int,session:AsyncSession):
        statement = select(Rule).where(Rule.rule_id == rule_id)
        rule = (await session.exec(statement)).first()
        return rule 
    
    async def add_rule(self,rule_data:RuleSchamas,session:AsyncSession):
        rule=Rule(**rule_data.model_dump())
        session.add(rule)
        await session.commit()
        return rule 
    
    async def detete(self,doctor:Doctor,session:AsyncSession):
        result = await session.exec(select(Patient).where(Patient.doctor_id == doctor.id))
        patients = result.all()
        for patient in patients:
            patient.doctor_id = None  
            session.add(patient)
        await session.delete(doctor)
        
    
    def check_with_rule(self, patient: Patient, latest_symptoms: LatestSymptoms):
        if latest_symptoms.general_symptoms is None and \
        latest_symptoms.specific_symptoms is None and \
        latest_symptoms.radio_image is None:
            
            return 0
        rd = latest_symptoms.radio_image
        gs = latest_symptoms.general_symptoms
        ss = latest_symptoms.specific_symptoms

        # RULE 1
        if patient.age > 62 and patient.antecedents > 0 and gs and gs.seizures == 2 and gs.drowsiness == 1 and rd and rd.type >= 2:
            return 1

        # RULE 2
        if ss and gs and ss.pressure >= 2 and gs.fatigue == 2 and gs.memory_pb >= 2:
            return 2

        # RULE 3
        if ss and gs and ss.balance_loss == 1 and ss.muscle >= 2 and patient.age > 50:
            return 3

        # RULE 4
        if ss and gs and ss.judgment_degradation >= 2 and ss.sense_degradation >= 2 and gs.seizures == Seizures.TC:
            return 4
        # RULE 5
        if gs and rd and gs.seizures == Seizures.M and gs.fatigue <= 1 and rd.type == 0:
            return 5

        # RULE 6
        if gs and gs.drowsiness == 2 and ss and ss.pressure >= 2 and patient.age > 55:
            return 6

        # RULE 7
        if gs and gs.fatigue == 2 and gs.memory_pb >= 1 and gs.seizures in [Seizures.TC, Seizures.S]:
            return 7

        # RULE 8
        if gs and ss and ss.muscle >= 2 and ss.swallowing >= 2 and rd and rd.type >= 2:
            return 8

        # No rule matched
        return -1

        
    def check_with_ai(self,patient: Patient, latest_symptoms: LatestSymptoms):
        
        input_data = {'age': patient.age, 'gender': patient.gender, 'antecedents': patient.antecedents}
        
        ai_result = []

        
        try:
            if  latest_symptoms.general_symptoms  and   latest_symptoms.specific_symptoms:
                input_data.update(GeneralSymptomsBase(**latest_symptoms.general_symptoms.model_dump()))
                input_data.update(SpecificSymptomsBase(**latest_symptoms.specific_symptoms.model_dump()))
                
                ml_pred = requests.post('https://brain-tumor-server-prediction.onrender.com/predict/ml', json=input_data)
                if ml_pred.status_code == 200:
                    ai_result.append( ml_pred.json())

        except Exception as e:
            pass
        
        try:   
            if latest_symptoms.radio_image:
                resp = requests.get(latest_symptoms.radio_image.image)
                if resp.status_code == 200:
                    
                    files = {'image': ('image.jpg', resp.content, resp.headers.get('Content-Type', 'image/jpeg'))}
                    
                    cnn_pred = requests.post('https://brain-tumor-server-prediction.onrender.com/predict/cnn', files=files)
                    if cnn_pred.status_code == 200:
                        ai_result.append( cnn_pred.json())
                    
                
            
        except Exception as e:
            pass

        return ai_result






