from fastapi import APIRouter, HTTPException,status
from App.models.DoctorModel import Doctor
from ..models.UserModel import User
from ..services.DoctorServices import DoctorServices
from ..models.RuleModel import Rule
from ..services.UserServices import UserServices
from ..services.PatientServices import PatientServices
from ..schemas.UserSchemas import UserCreate
from ..schemas.DoctorSchemas import DoctorCreate,DoctorUpdate,DoctorOut
from ..schemas.common import NewDoctor,Message,CkeckResult
from ..schemas.RuleSchemas import RuleOut , Rule as RuleSchemas
from ..schemas.types import Role
from ..schemas.PatientSchemas import PatientOut
from uuid import UUID
from sqlmodel import select
from ..dependancies.common import db_dependency
from typing import Optional,List
from ..dependancies.auth import only_admins,only_doctors



router = APIRouter()
user_services=UserServices()
doctor_services=DoctorServices()
patient_services=PatientServices()

@router.post("/new-doctor",dependencies=[only_admins],response_model=DoctorOut)
async def create_doctor(data: NewDoctor, session: db_dependency):
        if await user_services.check_user_exist(data.user.phone_number,session):
            raise HTTPException(detail='User is already exist.',status_code=400)
        user =user_services.add(user_data=UserCreate(**data.user.model_dump(),password=data.user.phone_number,role=Role.DOCTOR),session=session)
        doctor =doctor_services.add(doctor_data=DoctorCreate(**data.doctor.model_dump(),user_id=user.id),session=session)
        await session.commit()
        return doctor

    
    
@router.get("/all",response_model=List[Doctor],dependencies=[only_admins])
async def get_all_doctors(session:db_dependency,page:Optional[int]=1,limit:Optional[int]=10):
    doctors= await doctor_services.get_all(session=session,page=page,limit=limit)
    return doctors



@router.get('/me',dependencies=[only_doctors],response_model=DoctorOut)
async def get_doctor_info(session:db_dependency,current_user:User=only_doctors):
    doctor =await doctor_services.get_by_user_id(current_user.id,session)
    return doctor



@router.get("/get-patients",response_model=List[PatientOut])
async def get_patients_for_doctor(session:db_dependency,user:User=only_doctors):
    doctor = await doctor_services.get_by_user_id(user.id,session)
    if not doctor:
        raise HTTPException(detail='Doctor is not found.',status_code=status.HTTP_404_NOT_FOUND)
    patients = await patient_services.get_all_for_doctor(doctor.id,session)
    return patients

@router.get('/rules',response_model=List[RuleOut])
async def getRules(session:db_dependency):
    statement = select(Rule)
    result = await session.exec(statement)
    return result.all()

@router.get('/rules/{rule_id}',response_model=RuleOut)
async def getSingleRule(rule_id:int,session:db_dependency):
    rule = await doctor_services.get_rule(rule_id,session)
    if not rule :
        raise HTTPException(status_code=404,detail='Rule is not found!.')
    return rule

@router.get("/{id}",response_model=DoctorOut)
async def get_doctor(id:UUID,session:db_dependency):
    doctor = await doctor_services.get(id,session)
    return doctor 

@router.put("/{id}",response_model=DoctorOut)
async def update_doctor(id:UUID,data:DoctorUpdate,session:db_dependency):
    doctor = await doctor_services.get(id,session)
    if not doctor :
        raise HTTPException(detail='Doctor is not Found',status_code=404)
    doctor = doctor_services.update(doctor ,data,session)
    await session.commit()
    return doctor 


@router.post("/check/{patient_id}" ,response_model=CkeckResult)
async def check(patient_id:UUID,session:db_dependency,current_user:User=only_doctors) :
    patient =await patient_services.get(patient_id,session)
    if not patient :
        raise HTTPException(detail='Patient is not found.',status_code=status.HTTP_404_NOT_FOUND)
    doctor =await doctor_services.get_by_user_id(current_user.id,session)
    if patient.doctor_id !=doctor.id  :
       raise HTTPException (detail="Not allow to check.",status_code=400)
    lts_info = await patient_services.get_latest_infos(patient_id,session)
    rule_check=doctor_services.check_with_rule(patient,latest_symptoms=lts_info)
    if rule_check==0:
        raise HTTPException(detail='Patient has no symptoms!.',status_code=400)
    
    if rule_check!=-1:
        rule = await doctor_services.get_rule(rule_check,session)
    else :
        rule =RuleSchemas(rule_id=-1,rule_description='No rule applied!.')
    airesult =doctor_services.check_with_ai(patient,lts_info)
    
    check_result=CkeckResult(aipchecks=airesult,rule_result=rule)
        
    return check_result



@router.delete("/{id}",status_code=status.HTTP_200_OK,dependencies=[only_admins],response_model=Message[None])
async def delete_doctor(id:UUID,session:db_dependency):
        doctor = await doctor_services.get(doctor_id=id,session=session)
        if not doctor:
            raise HTTPException(status_code=404, detail="Doctor not found")
        user = await user_services.get(doctor.user_id,session)
        
        await doctor_services.detete(doctor,session) 
        await user_services.delete(user,session)
        await session.commit()
        return Message(message='deleted')
    
    

