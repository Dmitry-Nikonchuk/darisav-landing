"use client";
import Image from "next/image";
import type { AdditionalCourse } from "@/lib/additional-courses";
import type { SiteCopy } from "@/lib/site-copy";

export default function AdditionalCourseCard({ course, copy, onOpen }: { course: AdditionalCourse; copy: SiteCopy; onOpen: () => void }) {
  return <article className="course-card course-card-base">
    {course.image && <div className="course-card-image"><Image src={course.image} alt={course.imageAlt} fill unoptimized sizes="(max-width: 760px) 100vw, 50vw" className="cover-image" /></div>}
    <div className="course-card-content"><h3>{course.title}</h3>{course.subtitle && <p className="course-card-subtitle">{course.subtitle}</p>}
      <button className="course-card-open" type="button" onClick={onOpen}>{copy.courseMore}</button>
      {course.bookingUrl && <a className="course-card-price course-card-buy" href={course.bookingUrl} target="_blank" rel="noopener noreferrer">{copy.courseBookingLink}</a>}
    </div>
  </article>;
}
