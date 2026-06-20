import SubjectCard from "../../components/SubjectCard/SubjectCard";
import { subjects } from "../../assets/mockData/subjects";

const Subjects = () => {
  return (
    <div className="grid md:grid-cols-3 gap-4 p-6">
      {subjects.map(subject => (
        <SubjectCard
          key={subject.id}
          subject={subject}
        />
      ))}
    </div>
  );
};

export default Subjects;