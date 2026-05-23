pragma solidity ^0.5.1;

contract Agent {
    struct Patient {
        string name;
        uint age;
        address[] doctorAccessList;
        string record;
    }

    struct Doctor {
        string name;
        uint age;
        address[] patientAccessList;
    }

    address[] public patientList;
    address[] public doctorList;
    mapping(address => Patient) public patientInfo;
    mapping(address => Doctor) public doctorInfo;
    mapping(address => mapping(address => string)) public patientToDoctorReviews;

    function add_agent(string memory _name, uint _age, uint _designation, string memory _record) public {
        address addr = msg.sender;
        if (_designation == 0) {
            require(bytes(patientInfo[addr].name).length == 0, "Patient already registered");
            Patient storage p = patientInfo[addr];
            p.name = _name;
            p.age = _age;
            p.record = _record;
            patientList.push(addr);
        } else if (_designation == 1) {
            require(bytes(doctorInfo[addr].name).length == 0, "Doctor already registered");
            Doctor storage d = doctorInfo[addr];
            d.name = _name;
            d.age = _age;
            doctorList.push(addr);
        } else {
            revert("Invalid designation");
        }
    }

    function get_patient(address addr) public view returns (string memory, uint, string memory) {
        return (patientInfo[addr].name, patientInfo[addr].age, patientInfo[addr].record);
    }

    function get_doctor(address addr) public view returns (string memory, uint) {
        return (doctorInfo[addr].name, doctorInfo[addr].age);
    }

    function grant_access(address doctor) public {
        require(bytes(patientInfo[msg.sender].name).length > 0, "Only registered patients can grant access");
        require(bytes(doctorInfo[doctor].name).length > 0, "Target must be a registered doctor");
        patientInfo[msg.sender].doctorAccessList.push(doctor);
        doctorInfo[doctor].patientAccessList.push(msg.sender);
    }

    function revoke_access(address doctor) public {
        require(bytes(patientInfo[msg.sender].name).length > 0, "Only registered patients can revoke access");
        
        bool foundDoctor = false;
        for (uint i = 0; i < patientInfo[msg.sender].doctorAccessList.length; i++) {
            if (patientInfo[msg.sender].doctorAccessList[i] == doctor) {
                patientInfo[msg.sender].doctorAccessList[i] = patientInfo[msg.sender].doctorAccessList[patientInfo[msg.sender].doctorAccessList.length - 1];
                patientInfo[msg.sender].doctorAccessList.length--;
                foundDoctor = true;
                break;
            }
        }
        require(foundDoctor, "Doctor does not have access");

        for (uint i = 0; i < doctorInfo[doctor].patientAccessList.length; i++) {
            if (doctorInfo[doctor].patientAccessList[i] == msg.sender) {
                doctorInfo[doctor].patientAccessList[i] = doctorInfo[doctor].patientAccessList[doctorInfo[doctor].patientAccessList.length - 1];
                doctorInfo[doctor].patientAccessList.length--;
                break;
            }
        }
    }

    function get_accessed_doctorlist_for_patient(address addr) public view returns (address[] memory) {
        return patientInfo[addr].doctorAccessList;
    }

    function get_accessed_patientlist_for_doctor(address addr) public view returns (address[] memory) {
        return doctorInfo[addr].patientAccessList;
    }

    function get_patient_list() public view returns (address[] memory) {
        return patientList;
    }

    function get_doctor_list() public view returns (address[] memory) {
        return doctorList;
    }

    function update_patient_record(address patient, string memory review) public {
        require(bytes(doctorInfo[msg.sender].name).length > 0, "Only registered doctor can update");
        
        bool hasAccess = false;
        for(uint i = 0; i < doctorInfo[msg.sender].patientAccessList.length; i++) {
            if(doctorInfo[msg.sender].patientAccessList[i] == patient) {
                hasAccess = true;
                break;
            }
        }
        require(hasAccess, "Doctor does not have access to this patient");
        
        patientToDoctorReviews[patient][msg.sender] = review;
    }

    function get_patient_doctor_review(address patient, address doctor) public view returns (string memory) {
        return patientToDoctorReviews[patient][doctor];
    }
}

